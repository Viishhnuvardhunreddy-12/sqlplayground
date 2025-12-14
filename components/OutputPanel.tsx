import React, { useState } from 'react';
import { Terminal, AlertCircle, CheckCircle, Copy, Check } from 'lucide-react';
import { OutputPanelProps } from '../types';

export const OutputPanel: React.FC<OutputPanelProps> = ({ results, error }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    let textToCopy = '';

    if (error) {
      textToCopy = error;
    } else if (results && results.length > 0) {
      // Format as TSV (Tab Separated Values) for easy pasting into Excel/Sheets
      textToCopy = results.map(result => {
        const headers = result.columns.join('\t');
        const rows = result.values.map(row => 
          row.map(cell => cell === null ? 'NULL' : String(cell)).join('\t')
        ).join('\n');
        return `${headers}\n${rows}`;
      }).join('\n\n');
    } else if (results) {
      textToCopy = "Query executed successfully.";
    } else {
      return;
    }

    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const hasContent = error || results;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm overflow-hidden transition-colors duration-200">
      <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between flex-none">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">Output</span>
        </div>

        {hasContent && (
          <button 
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors focus:outline-none"
            title="Copy output to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-600 dark:text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? <span className="text-green-600 dark:text-green-400">Copied</span> : <span>Copy</span>}
          </button>
        )}
      </div>
      
      <div className="flex-1 p-0 overflow-auto bg-white dark:bg-gray-800">
        {error ? (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-mono text-sm flex gap-2 items-start">
            <AlertCircle className="w-5 h-5 flex-none mt-0.5" />
            <div className="whitespace-pre-wrap break-words">{error}</div>
          </div>
        ) : results && results.length > 0 ? (
           <div className="p-2 sm:p-4 space-y-6">
             {results.map((result, idx) => (
               <div key={idx} className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
                 <table className="w-full text-sm text-left border-collapse">
                   <thead className="text-xs text-gray-700 dark:text-gray-200 uppercase bg-gray-100 dark:bg-gray-700 sticky top-0">
                     <tr>
                       {result.columns.map((col, i) => (
                         <th key={i} className="px-4 py-2 border-b border-gray-200 dark:border-gray-600 font-bold whitespace-nowrap">
                           {col}
                         </th>
                       ))}
                     </tr>
                   </thead>
                   <tbody>
                     {result.values.map((row, rowIdx) => (
                       <tr key={rowIdx} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 last:border-0">
                         {row.map((cell, cellIdx) => (
                           <td key={cellIdx} className="px-4 py-2 text-gray-600 dark:text-gray-300 whitespace-nowrap border-r last:border-r-0 border-gray-100 dark:border-gray-700/50">
                             {cell === null ? <span className="text-gray-400 dark:text-gray-500 italic">NULL</span> : String(cell)}
                           </td>
                         ))}
                       </tr>
                     ))}
                   </tbody>
                 </table>
                 <div className="px-3 py-1 bg-gray-50 dark:bg-gray-800/50 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
                    {result.values.length} row(s) returned
                 </div>
               </div>
             ))}
           </div>
        ) : results ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
               <CheckCircle className="w-8 h-8 text-green-500 mb-2" />
               <p>Query executed successfully.</p>
               <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">No results returned (e.g., INSERT/UPDATE).</p>
            </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500 select-none">
            <p className="mb-2 italic">No output yet</p>
            <p className="text-xs">Click "Run SQL" to execute the query.</p>
          </div>
        )}
      </div>
    </div>
  );
};