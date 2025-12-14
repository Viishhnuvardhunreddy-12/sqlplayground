import React, { useState, useEffect, useRef } from 'react';
import { SignInPage } from './components/SignInPage';
import { SignUpPage } from './components/SignUpPage';
import { Login } from './components/Login';
import { SqlEditor } from './components/SqlEditor';
import { SchemaViewer } from './components/SchemaViewer';
import { QuestionPanel } from './components/QuestionPanel';
import { OutputPanel } from './components/OutputPanel';
import { INITIAL_SQL_CODE, INITIAL_DB_SETUP } from './constants';
import { Code2, Loader2, Upload, Download, Database, BookOpen, Terminal, Sun, Moon } from 'lucide-react';
import { TableSchema, QueryResult, Question } from './types';
import { SignedIn, SignedOut, useClerk } from '@clerk/clerk-react';

// Declare globals for sql.js loaded via script tag
declare global {
  interface Window {
    initSqlJs: (config: any) => Promise<any>;
  }
}

type SidebarTab = 'schema' | 'questions';
type MobileTab = 'editor' | 'output' | 'schema' | 'questions';

// Max file size for imports (10MB) to prevent browser crash/DoS
const MAX_IMPORT_SIZE = 10 * 1024 * 1024;

// Security: Allowed MIME types for file uploads
const ALLOWED_MIME_TYPES = [
  'application/x-sqlite3',
  'application/vnd.sqlite3',
  'application/octet-stream',
  'text/plain',
  'application/sql'
];

// Helper component for bottom nav
const MobileTabButton = ({ active, onClick, icon: Icon, label }: any) => (
  <button
    onClick={onClick}
    className={`flex-1 flex flex-col items-center justify-center gap-1 transition-colors ${
      active ? 'text-brand-600 dark:text-brand-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
    }`}
  >
    <Icon className={`w-5 h-5 ${active ? 'fill-current opacity-20 stroke-2' : 'stroke-2'}`} />
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);

export default function App() {
  const { loaded: clerkLoaded } = useClerk();
  const [db, setDb] = useState<any>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<QueryResult[] | null>(null);
  const [tables, setTables] = useState<TableSchema[]>([]);
  
  // Editor code state lifted up to App
  const [code, setCode] = useState(INITIAL_SQL_CODE);
  
  // Sidebar state (Desktop)
  const [activeTab, setActiveTab] = useState<SidebarTab>('schema');

  // Mobile Tab state
  const [mobileTab, setMobileTab] = useState<MobileTab>('editor');

  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Hidden file input for import
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize DB
  useEffect(() => {
    const initDB = async () => {
      try {
        if (!window.initSqlJs) {
          throw new Error("SQL.js not loaded");
        }
        
        const SQL = await window.initSqlJs({
          locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
        });

        const newDb = new SQL.Database();
        newDb.run(INITIAL_DB_SETUP);
        setDb(newDb);
        setIsReady(true);
        fetchSchema(newDb);
      } catch (e) {
        console.error("Failed to initialize database", e);
        setError("Failed to load SQL engine.");
      }
    };

    initDB();
  }, []);

  // Sync Dark Mode with DOM
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const fetchSchema = (database: any) => {
    try {
      // Get all table and view names
      const result = database.exec("SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY name");
      
      if (result.length > 0) {
        const rows = result[0].values;
        
        const newSchema: TableSchema[] = rows.map((row: any[]) => {
          const tableName = row[0];
          const type = row[1];
          
          let columns: string[] = [];
          
          try {
            // Get columns for each table/view
            // PRAGMA table_info works for views too. 
            // We wrap in try/catch because querying a broken view (e.g. invalid column ref) can throw.
            const columnsResult = database.exec(`PRAGMA table_info("${tableName}")`);
            columns = columnsResult.length > 0 
              ? columnsResult[0].values.map((col: any[]) => col[1]) // col[1] is name
              : [];
          } catch (err) {
            console.warn(`Could not fetch schema for ${type} '${tableName}':`, err);
            // Default to empty columns if view is invalid
          }
          
          return {
            tableName,
            columns,
            type
          };
        });
        
        setTables(newSchema);
      } else {
        setTables([]);
      }
    } catch (e) {
      console.error("Error fetching schema:", e);
    }
  };

  const handleRun = (sqlToRun: string) => {
    if (!db) return;
    
    setError(null);
    setResults(null);

    try {
      // exec returns an array of result objects
      const res = db.exec(sqlToRun);
      setResults(res);
      
      // Refresh schema in case of CREATE/DROP tables or views
      fetchSchema(db);
      
      // On mobile, switch to output tab to see results
      setMobileTab('output');
    } catch (err: any) {
      setError(err.message);
      setMobileTab('output'); // Show error in output tab
    }
  };

  const handleReset = () => {
    if (!db) return;
    
    // Close existing DB
    db.close();
    
    // Re-initialize (Synchronously since SQL engine is loaded)
    window.initSqlJs({
       locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
    }).then((SQL: any) => {
       const newDb = new SQL.Database();
       newDb.run(INITIAL_DB_SETUP);
       setDb(newDb);
       fetchSchema(newDb);
       
       // Clear output and reset editor
       setResults(null);
       setError(null);
       setCode(INITIAL_SQL_CODE);
       setMobileTab('editor');
    });
  };

  const handleTableSelect = (tableName: string) => {
    const newCode = `SELECT * FROM ${tableName};`;
    setCode(newCode);
    handleRun(newCode);
  };

  const handleLoadQuestion = (question: Question) => {
    const newCode = `-- Question: ${question.title}\n-- ${question.description}\n\nSELECT * FROM Customers; -- Replace with your query`;
    setCode(newCode);
    setMobileTab('editor'); // Switch to editor so user can start typing
  };

  const handleExport = () => {
    if (!db) return;
    try {
      const binaryArray = db.export();
      const blob = new Blob([binaryArray], { type: 'application/x-sqlite3' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sql-playground-export.sqlite';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (e) {
      console.error("Export failed", e);
      setError("Failed to export database.");
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // SECURITY: Validate File Size
    if (file.size > MAX_IMPORT_SIZE) {
        setError(`Security Error: File size exceeds ${MAX_IMPORT_SIZE / (1024 * 1024)}MB limit.`);
        e.target.value = ''; // Reset input
        return;
    }

    const fileName = file.name.toLowerCase();
    
    // SECURITY: Strict extension check
    const isValidExt = fileName.endsWith('.sql') || fileName.endsWith('.sqlite') || fileName.endsWith('.db');
    if (!isValidExt) {
        setError("Security Error: Invalid file type. Only .sql, .sqlite, and .db files are allowed.");
        e.target.value = ''; // Reset input
        return;
    }

    const isSqlScript = fileName.endsWith('.sql');
    const reader = new FileReader();

    reader.onload = async (event) => {
        try {
            if (!window.initSqlJs) throw new Error("SQL.js not ready");
            
            const SQL = await window.initSqlJs({
                 locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
            });

            if (db) db.close();

            let newDb;
            if (isSqlScript) {
                const sqlText = event.target?.result as string;
                newDb = new SQL.Database();
                newDb.run(sqlText);
            } else {
                const buffer = event.target?.result as ArrayBuffer;
                const u8 = new Uint8Array(buffer);
                newDb = new SQL.Database(u8);
            }

            setDb(newDb);
            fetchSchema(newDb);
            setResults(null);
            setError(null);
            // Sanitize filename in comment just in case, though usually unnecessary in comments
            const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
            setCode(`-- Database imported: ${safeName}`); 
        } catch (err: any) {
            console.error(err);
            setError("Failed to import database. The file might be corrupted or incompatible.");
        }
    };

    if (isSqlScript) {
        reader.readAsText(file);
    } else {
        reader.readAsArrayBuffer(file);
    }
    
    // Reset input
    e.target.value = '';
  };

  // Show loading while Clerk is initializing
  if (!clerkLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100 dark:bg-gray-900 gap-2 text-gray-600 dark:text-gray-300">
        <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
        <span className="font-medium">Loading...</span>
      </div>
    );
  }

  if (!isReady) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100 dark:bg-gray-900 gap-2 text-gray-600 dark:text-gray-300">
        <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
        <span className="font-medium">Loading SQL Engine...</span>
      </div>
    );
  }

  // Handle routing based on pathname
  const pathname = window.location.pathname;
  
  if (pathname === '/sign-up') {
    return <SignUpPage />;
  }

  return (
    <>
      <SignedOut>
        <SignInPage />
      </SignedOut>
      <SignedIn>
        <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-200">
      {/* Header */}
      <header className="flex-none h-14 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 flex items-center justify-between shadow-sm z-20 relative transition-colors duration-200">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-blue-100 dark:bg-blue-900/50 rounded-md">
              <Code2 className="w-5 h-5 text-brand-600 dark:text-brand-400" />
            </div>
            <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100 tracking-tight hidden sm:block">
              SQL<span className="text-brand-600 dark:text-brand-400">Playground</span>
            </h1>
            <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100 tracking-tight sm:hidden">
              SQL<span className="text-brand-600 dark:text-brand-400">Pg</span>
            </h1>
          </div>
          {/* Tagline */}
          <div className="hidden lg:flex items-center h-6 pl-4 border-l border-gray-300 dark:border-gray-600">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Practice SQL queries in browser
            </p>
          </div>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center gap-2">
           <input 
             type="file" 
             ref={fileInputRef} 
             onChange={handleFileChange} 
             className="hidden" 
             accept=".sqlite,.db,.sql"
           />
           
           <button 
             onClick={() => setIsDarkMode(!isDarkMode)}
             className="flex items-center justify-center w-8 h-8 rounded-full text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors focus:outline-none"
             title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
           >
             {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
           </button>

           <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 mx-1"></div>

           <button 
             onClick={handleImportClick}
             className="flex items-center gap-2 px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
             title="Import .sqlite or .sql file"
           >
             <Upload className="w-4 h-4" />
             <span className="hidden sm:inline">Import DB</span>
           </button>

           <button 
             onClick={handleExport}
             className="flex items-center gap-2 px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
             title="Download current database"
           >
             <Download className="w-4 h-4" />
             <span className="hidden sm:inline">Export DB</span>
           </button>

           <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 mx-1"></div>

           <Login />
        </div>
      </header>

      {/* 
        DESKTOP LAYOUT (md:flex)
        Split pane layout: Editor+Output on Left, Sidebar on Right
      */}
      <main className="hidden md:flex flex-1 flex-col md:flex-row overflow-hidden p-3 gap-3">
        {/* Left Panel: Editor & Output */}
        <div className="flex-1 flex flex-col min-w-0 gap-3 md:basis-[75%] lg:basis-[80%]">
          <div className="flex-[2] min-h-0">
            <SqlEditor 
              code={code} 
              onChange={setCode}
              onRun={handleRun} 
              onReset={handleReset}
              isDarkMode={isDarkMode}
            />
          </div>
          <div className="flex-1 min-h-[200px]">
            <OutputPanel results={results} error={error} />
          </div>
        </div>

        {/* Right Panel: Schema/Questions Sidebar */}
        <div className="flex flex-col md:basis-[25%] lg:basis-[20%] min-w-[200px] max-w-[350px] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm overflow-hidden transition-colors duration-200">
          {/* Sidebar Tabs */}
          <div className="flex border-b border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setActiveTab('schema')}
              className={`flex-1 py-2 text-sm font-medium text-center focus:outline-none transition-colors ${
                activeTab === 'schema' 
                  ? 'text-brand-600 dark:text-brand-400 border-b-2 border-brand-600 dark:border-brand-400 bg-blue-50/50 dark:bg-blue-900/20' 
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Database className="w-4 h-4" />
                <span>Database</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('questions')}
              className={`flex-1 py-2 text-sm font-medium text-center focus:outline-none transition-colors ${
                activeTab === 'questions' 
                  ? 'text-brand-600 dark:text-brand-400 border-b-2 border-brand-600 dark:border-brand-400 bg-blue-50/50 dark:bg-blue-900/20' 
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span>Questions</span>
              </div>
            </button>
          </div>

          {/* Sidebar Content */}
          <div className="flex-1 overflow-hidden">
            {activeTab === 'schema' ? (
              <div className="h-full [&>div]:border-0 [&>div]:shadow-none [&>div]:rounded-none">
                 <SchemaViewer tables={tables} onSelectTable={handleTableSelect} />
              </div>
            ) : (
              <div className="h-full [&>div]:border-0 [&>div]:shadow-none [&>div]:rounded-none">
                <QuestionPanel onLoadQuestion={handleLoadQuestion} />
              </div>
            )}
          </div>
        </div>
      </main>


      {/* 
        MOBILE LAYOUT (md:hidden)
        Full screen active tab with bottom navigation
      */}
      <main className="md:hidden flex flex-col flex-1 overflow-hidden bg-white dark:bg-gray-900 transition-colors duration-200">
         <div className="flex-1 overflow-hidden relative">
            {/* Editor View */}
            <div className={`absolute inset-0 flex flex-col ${mobileTab === 'editor' ? 'z-10' : 'z-0 invisible'}`}>
               <SqlEditor 
                  code={code} 
                  onChange={setCode}
                  onRun={handleRun} 
                  onReset={handleReset} 
                  isDarkMode={isDarkMode}
               />
            </div>

            {/* Output View */}
            <div className={`absolute inset-0 flex flex-col ${mobileTab === 'output' ? 'z-10' : 'z-0 invisible'}`}>
               <div className="h-full [&>div]:border-0 [&>div]:shadow-none [&>div]:rounded-none">
                  <OutputPanel results={results} error={error} />
               </div>
            </div>

            {/* Schema View */}
            <div className={`absolute inset-0 flex flex-col ${mobileTab === 'schema' ? 'z-10' : 'z-0 invisible'}`}>
               <div className="h-full [&>div]:border-0 [&>div]:shadow-none [&>div]:rounded-none">
                  <SchemaViewer tables={tables} onSelectTable={handleTableSelect} />
               </div>
            </div>

            {/* Questions View */}
            <div className={`absolute inset-0 flex flex-col ${mobileTab === 'questions' ? 'z-10' : 'z-0 invisible'}`}>
               <div className="h-full [&>div]:border-0 [&>div]:shadow-none [&>div]:rounded-none">
                  <QuestionPanel onLoadQuestion={handleLoadQuestion} />
               </div>
            </div>
         </div>
         
         {/* Bottom Navigation */}
         <div className="flex-none h-16 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex justify-between px-4 pb-1 safe-bottom transition-colors duration-200">
            <MobileTabButton 
              active={mobileTab === 'editor'} 
              onClick={() => setMobileTab('editor')} 
              icon={Code2} 
              label="Editor" 
            />
            <MobileTabButton 
              active={mobileTab === 'output'} 
              onClick={() => setMobileTab('output')} 
              icon={Terminal} 
              label="Output" 
            />
            <MobileTabButton 
              active={mobileTab === 'schema'} 
              onClick={() => setMobileTab('schema')} 
              icon={Database} 
              label="Schema" 
            />
            <MobileTabButton 
              active={mobileTab === 'questions'} 
              onClick={() => setMobileTab('questions')} 
              icon={BookOpen} 
              label="Tasks" 
            />
         </div>
      </main>
      </div>
      </SignedIn>
    </>
  );
}