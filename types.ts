
export interface TableSchema {
  tableName: string;
  columns: string[];
  type: 'table' | 'view';
}

export interface SqlEditorProps {
  code: string;
  onChange: (code: string) => void;
  onRun: (code: string) => void;
  onReset: () => void;
  isDarkMode?: boolean;
}

export interface SchemaViewerProps {
  tables: TableSchema[];
  onSelectTable: (tableName: string) => void;
}

export interface QueryResult {
  columns: string[];
  values: any[][];
}

export interface OutputPanelProps {
  results: QueryResult[] | null;
  error: string | null;
}

export interface EditorTheme {
  id: string;
  name: string;
  colors: {
    background: string;
    foreground: string;
    lineNumbersBg: string;
    lineNumbersFg: string;
    border: string;
    keyword: string;
    function: string;
    string: string;
    number: string;
    comment: string;
    operator: string;
  };
}

export interface Question {
  id: number;
  title: string;
  description: string;
}

export interface QuestionPanelProps {
  onLoadQuestion: (question: Question) => void;
}