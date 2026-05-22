// @ts-nocheck
// sqlWorker.ts
// Background Web Worker for multi-threaded SQLite query executions via SQL.js

// Load SQL.js in the background thread
importScripts("https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/sql-wasm.min.js");

let db: any = null;

// Helper to fetch schema of all tables and views in the database
function fetchSchema() {
  if (!db) return [];
  try {
    const result = db.exec("SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY name");
    if (result.length > 0) {
      const rows = result[0].values;
      return rows.map((row: any[]) => {
        const tableName = row[0];
        const type = row[1];
        let columns: string[] = [];
        try {
          const columnsResult = db.exec(`PRAGMA table_info("${tableName}")`);
          columns = columnsResult.length > 0 
            ? columnsResult[0].values.map((col: any[]) => col[1])
            : [];
        } catch (err) {
          console.warn(`[Worker] Could not fetch schema for ${type} '${tableName}':`, err);
        }
        return { tableName, columns, type };
      });
    }
  } catch (e) {
    console.error("[Worker] Error fetching schema:", e);
  }
  return [];
}

self.onmessage = async (event: MessageEvent) => {
  const { type, payload } = event.data;

  try {
    if (!self.initSqlJs) {
      throw new Error("SQL.js not loaded inside worker");
    }

    const SQL = await self.initSqlJs({
      locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
    });

    switch (type) {
      case 'INIT': {
        const { initSqlText } = payload;
        if (db) db.close();
        db = new SQL.Database();
        if (initSqlText) {
          db.run(initSqlText);
        }
        const tables = fetchSchema();
        self.postMessage({ type: 'INIT_SUCCESS', payload: { tables } });
        break;
      }

      case 'RUN': {
        const { sqlToRun } = payload;
        if (!db) {
          throw new Error("Database not initialized");
        }
        // Execute SQL statement
        const results = db.exec(sqlToRun);
        // Refresh schema in case of DDL modifications
        const tables = fetchSchema();
        self.postMessage({ type: 'RUN_SUCCESS', payload: { results, tables } });
        break;
      }

      case 'RESET': {
        const { initSqlText } = payload;
        if (db) db.close();
        db = new SQL.Database();
        if (initSqlText) {
          db.run(initSqlText);
        }
        const tables = fetchSchema();
        self.postMessage({ type: 'RESET_SUCCESS', payload: { tables } });
        break;
      }

      case 'IMPORT': {
        const { buffer, isSqlScript, fileName } = payload;
        if (db) db.close();

        if (isSqlScript) {
          const sqlText = new TextDecoder().decode(buffer);
          db = new SQL.Database();
          db.run(sqlText);
        } else {
          const u8 = new Uint8Array(buffer);
          db = new SQL.Database(u8);
        }

        // Basic Sanity Validation Check
        try {
          db.exec("SELECT name FROM sqlite_master WHERE type IN ('table','view') LIMIT 1");
        } catch (validateErr) {
          if (db) db.close();
          db = null;
          throw new Error("Imported file is not a valid or compatible SQLite database.");
        }

        const tables = fetchSchema();
        self.postMessage({ type: 'IMPORT_SUCCESS', payload: { tables, fileName } });
        break;
      }

      case 'EXPORT': {
        if (!db) {
          throw new Error("Database not initialized");
        }
        const binaryArray = db.export();
        // Transfer binaryArray buffer for optimal performance
        self.postMessage({ type: 'EXPORT_SUCCESS', payload: { buffer: binaryArray.buffer } }, [binaryArray.buffer]);
        break;
      }

      default:
        throw new Error(`Unknown action type: ${type}`);
    }
  } catch (err: any) {
    self.postMessage({ type: 'ERROR', payload: { error: err.message || String(err) } });
  }
};
