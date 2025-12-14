import React, { useState } from 'react';
import { Database, Table, ChevronRight, ChevronDown, Columns, Folder, FolderOpen, Eye } from 'lucide-react';
import { SchemaViewerProps, TableSchema } from '../types';

export const SchemaViewer: React.FC<SchemaViewerProps> = ({ tables, onSelectTable }) => {
  const [openTables, setOpenTables] = useState<string[]>([]);
  const [openFolders, setOpenFolders] = useState({
    tables: true,
    views: true
  });

  const toggleTable = (tableName: string) => {
    setOpenTables((prev) =>
      prev.includes(tableName)
        ? prev.filter((t) => t !== tableName)
        : [...prev, tableName]
    );
  };

  const toggleFolder = (folder: 'tables' | 'views') => {
    setOpenFolders(prev => ({ ...prev, [folder]: !prev[folder] }));
  };

  const regularTables = tables.filter(t => t.type === 'table');
  const views = tables.filter(t => t.type === 'view');

  const renderSchemaItem = (item: TableSchema, icon: React.ReactNode) => {
    const isOpen = openTables.includes(item.tableName);
    return (
      <div key={item.tableName} className="select-none pl-2">
        <div className="flex items-center w-full hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded transition-colors pr-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleTable(item.tableName);
            }}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded focus:outline-none"
          >
            {isOpen ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>
          
          <button 
            onClick={() => onSelectTable(item.tableName)}
            className="flex items-center gap-2 flex-1 py-1.5 text-sm text-gray-700 dark:text-gray-200 text-left focus:outline-none"
            title="Click to view data"
          >
            {icon}
            <span className="font-medium truncate">{item.tableName}</span>
          </button>
        </div>

        {isOpen && (
          <div className="ml-8 mt-1 mb-2 space-y-1 border-l-2 border-gray-100 dark:border-gray-700 pl-2">
            {item.columns.map((column) => (
              <div
                key={column}
                className="flex items-center gap-2 px-2 py-0.5 text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 cursor-default"
              >
                <Columns className="w-3 h-3 text-gray-400 dark:text-gray-500" />
                <span className="truncate">{column}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm flex flex-col transition-colors duration-200">
      <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2 flex-none">
        <Database className="w-4 h-4 text-gray-600 dark:text-gray-300" />
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Database Schema</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <div className="space-y-2">
          
          {/* Tables Folder */}
          <div>
            <button 
              onClick={() => toggleFolder('tables')}
              className="flex items-center gap-2 w-full px-2 py-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded"
            >
               {openFolders.tables ? <FolderOpen className="w-4 h-4" /> : <Folder className="w-4 h-4" />}
               <span>Tables ({regularTables.length})</span>
            </button>
            
            {openFolders.tables && (
              <div className="mt-1 space-y-0.5">
                {regularTables.map(table => renderSchemaItem(table, <Table className="w-4 h-4 text-blue-500 dark:text-blue-400" />))}
              </div>
            )}
          </div>

          {/* Views Folder - Only show if views exist */}
          {views.length > 0 && (
            <div>
              <button 
                onClick={() => toggleFolder('views')}
                className="flex items-center gap-2 w-full px-2 py-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded mt-2"
              >
                 {openFolders.views ? <FolderOpen className="w-4 h-4" /> : <Folder className="w-4 h-4" />}
                 <span>Views ({views.length})</span>
              </button>
              
              {openFolders.views && (
                <div className="mt-1 space-y-0.5">
                  {views.map(view => renderSchemaItem(view, <Eye className="w-4 h-4 text-purple-500 dark:text-purple-400" />))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
      
      <div className="p-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-xs text-center text-gray-400 dark:text-gray-500 flex-none">
        Read-only Schema Viewer
      </div>
    </div>
  );
};