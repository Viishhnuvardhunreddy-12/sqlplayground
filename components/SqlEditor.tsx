import React, { useState, useRef, useMemo } from 'react';
import { Play, RotateCcw, Palette, Zap } from 'lucide-react';
import { SqlEditorProps } from '../types';
import { EDITOR_THEMES, SQL_KEYWORDS, SQL_FUNCTIONS } from '../constants';

// Helper to escape HTML for safe rendering
const escapeHtml = (unsafe: string) => {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

export const SqlEditor: React.FC<SqlEditorProps> = ({ code, onChange, onRun, onReset }) => {
  const [activeTheme, setActiveTheme] = useState(EDITOR_THEMES[0]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  // Sync scroll: Textarea drives Pre and LineNumbers
  const handleScroll = () => {
    if (textareaRef.current) {
      const { scrollTop, scrollLeft } = textareaRef.current;
      if (preRef.current) {
        preRef.current.scrollTop = scrollTop;
        preRef.current.scrollLeft = scrollLeft;
      }
      if (lineNumbersRef.current) {
        lineNumbersRef.current.scrollTop = scrollTop;
      }
    }
  };

  const handleRunSelected = () => {
    if (!textareaRef.current) return;
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    
    // If nothing is selected, run the whole editor content instead of showing a blocking alert
    if (start === end) {
      onRun(code);
      return;
    }

    const selectedCode = code.substring(start, end);
    onRun(selectedCode);
  };

  // Generate syntax highlighted HTML
  const highlightedCode = useMemo(() => {
    // Custom Tokenizer
    let result = '';
    let i = 0;
    const length = code.length;

    while (i < length) {
      const char = code[i];

      // String literal (Single quotes)
      if (char === "'") {
        let end = code.indexOf("'", i + 1);
        if (end === -1) end = length;
        else end++; // Include closing quote
        const str = code.slice(i, end);
        result += `<span style="color: ${activeTheme.colors.string}">${escapeHtml(str)}</span>`;
        i = end;
        continue;
      }

      // Comment (-- ...)
      if (char === '-' && code[i + 1] === '-') {
        let end = code.indexOf('\n', i);
        if (end === -1) end = length;
        const comment = code.slice(i, end);
        result += `<span style="color: ${activeTheme.colors.comment}">${escapeHtml(comment)}</span>`;
        i = end;
        continue;
      }

      // Word (Keyword / Function / Identifier)
      if (/[a-zA-Z_]/.test(char)) {
        const match = code.slice(i).match(/^[a-zA-Z0-9_]+/);
        if (match) {
          const word = match[0];
          const upperWord = word.toUpperCase();
          
          if (SQL_KEYWORDS.has(upperWord)) {
            result += `<span style="color: ${activeTheme.colors.keyword}; font-weight: bold;">${escapeHtml(word)}</span>`;
          } else if (SQL_FUNCTIONS.has(upperWord)) {
            result += `<span style="color: ${activeTheme.colors.function}">${escapeHtml(word)}</span>`;
          } else {
            result += escapeHtml(word);
          }
          i += word.length;
          continue;
        }
      }

      // Numbers
      if (/[0-9]/.test(char)) {
        const match = code.slice(i).match(/^[0-9]+(\.[0-9]+)?/);
        if (match) {
          result += `<span style="color: ${activeTheme.colors.number}">${match[0]}</span>`;
          i += match[0].length;
          continue;
        }
      }

      // Newlines need special handling for PRE tag to align with Textarea
      if (char === '\n') {
          result += '\n'; // PRE tag handles \n correctly
          i++;
          continue;
      }

      // Everything else
      result += escapeHtml(char);
      i++;
    }

    // Add a trailing newline if code ends with newline, to ensure PRE height matches textarea
    if (code.endsWith('\n')) {
        result += ' '; 
    }

    return result;
  }, [code, activeTheme]);

  // Line numbers
  const lineCount = code.split('\n').length;
  const lines = Array.from({ length: Math.max(lineCount, 15) }, (_, i) => i + 1);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm overflow-hidden transition-colors duration-200">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-2 sm:px-4 py-2 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 flex-none z-10 gap-2">
        <div className="flex items-center gap-2 sm:gap-4 overflow-hidden">
          <span className="hidden sm:inline text-sm font-semibold text-gray-600 dark:text-gray-300 tracking-tight whitespace-nowrap">SQL Editor</span>
          
          <div className="flex items-center gap-2 pl-0 sm:pl-4 sm:border-l border-gray-200 dark:border-gray-600">
            <Palette className="w-4 h-4 text-gray-400 flex-none" />
            <select
              value={activeTheme.id}
              onChange={(e) => setActiveTheme(EDITOR_THEMES.find(t => t.id === e.target.value) || EDITOR_THEMES[0])}
              className="text-xs border border-gray-200 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer w-24 sm:w-auto"
            >
              {EDITOR_THEMES.map(theme => (
                <option key={theme.id} value={theme.id}>{theme.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-none">
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-600 hover:text-gray-900 dark:hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-gray-200 dark:focus:ring-gray-600"
            title="Reset Code"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          
          <div className="flex items-center rounded-md shadow-sm isolate">
            <button
              onClick={() => onRun(code)}
              className="relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-500 border-r border-brand-500 rounded-l transition-colors focus:z-10 focus:outline-none focus:ring-2 focus:ring-blue-300"
              title="Run All"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Run
            </button>
            <button
              onClick={handleRunSelected}
              className="relative flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-500 rounded-r transition-colors focus:z-10 focus:outline-none focus:ring-2 focus:ring-blue-300"
              title="Run Selected"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span className="hidden sm:inline">Selected</span>
            </button>
          </div>
        </div>
      </div>

      {/* Editor Container */}
      <div 
        className="relative flex-1 flex font-mono text-sm overflow-hidden"
        style={{ backgroundColor: activeTheme.colors.background }}
      >
        {/* Line Numbers */}
        <div
          ref={lineNumbersRef}
          className="w-8 sm:w-12 py-4 text-right pr-2 sm:pr-3 select-none border-r z-10 overflow-hidden flex-none"
          style={{ 
            backgroundColor: activeTheme.colors.lineNumbersBg,
            color: activeTheme.colors.lineNumbersFg,
            borderColor: activeTheme.colors.border
          }}
        >
          {lines.map((line) => (
            <div key={line} className="leading-6 text-[10px] sm:text-xs">
              {line}
            </div>
          ))}
        </div>

        {/* Code Area Wrapper */}
        <div className="relative flex-1 h-full overflow-hidden">
          
          {/* Syntax Highlighted Layer (Background) */}
          <pre
            ref={preRef}
            aria-hidden="true"
            className="absolute inset-0 p-4 m-0 overflow-hidden leading-6 whitespace-pre pointer-events-none"
            style={{
              fontFamily: 'inherit',
              color: activeTheme.colors.foreground,
            }}
            dangerouslySetInnerHTML={{ __html: highlightedCode }}
          />

          {/* Input Layer (Foreground) */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => onChange(e.target.value)}
            onScroll={handleScroll}
            className="absolute inset-0 w-full h-full p-4 m-0 bg-transparent border-none outline-none resize-none leading-6 whitespace-pre text-transparent caret-current"
            style={{
                fontFamily: 'inherit',
                color: 'transparent',
                caretColor: activeTheme.colors.foreground
            }}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            maxLength={500000} // Security: Prevent massive paste/clipboard DoS
          />
        </div>
      </div>
    </div>
  );
};