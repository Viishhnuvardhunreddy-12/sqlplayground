import { TableSchema, EditorTheme } from './types';

export const INITIAL_SQL_CODE = `SELECT * FROM Customers;`;

export const SQL_KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
  'CREATE', 'TABLE', 'DROP', 'ALTER', 'INDEX', 'JOIN', 'INNER', 'LEFT', 'RIGHT',
  'OUTER', 'ON', 'GROUP', 'BY', 'ORDER', 'HAVING', 'LIMIT', 'OFFSET', 'UNION',
  'ALL', 'DISTINCT', 'AS', 'AND', 'OR', 'NOT', 'NULL', 'IS', 'IN', 'BETWEEN',
  'LIKE', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'DEFAULT', 'CHECK', 'CONSTRAINT'
]);

export const SQL_FUNCTIONS = new Set([
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'UPPER', 'LOWER', 'LENGTH', 'SUBSTR',
  'TRIM', 'ROUND', 'COALESCE', 'DATE', 'TIME', 'DATETIME', 'NOW'
]);

export const EDITOR_THEMES: EditorTheme[] = [
  {
    id: 'vs-dark',
    name: 'VS Dark',
    colors: {
      background: '#1e1e1e',
      foreground: '#d4d4d4',
      lineNumbersBg: '#1e1e1e',
      lineNumbersFg: '#858585',
      border: '#333333',
      keyword: '#569cd6',
      function: '#dcdcaa',
      string: '#ce9178',
      number: '#b5cea8',
      comment: '#6a9955',
      operator: '#d4d4d4'
    },
  },
  {
    id: 'github-light',
    name: 'GitHub Light',
    colors: {
      background: '#ffffff',
      foreground: '#24292e',
      lineNumbersBg: '#f6f8fa',
      lineNumbersFg: '#babbbd',
      border: '#e1e4e8',
      keyword: '#d73a49',
      function: '#6f42c1',
      string: '#032f62',
      number: '#005cc5',
      comment: '#6a737d',
      operator: '#24292e'
    },
  },
  {
    id: 'dracula',
    name: 'Dracula',
    colors: {
      background: '#282a36',
      foreground: '#f8f8f2',
      lineNumbersBg: '#282a36',
      lineNumbersFg: '#6272a4',
      border: '#44475a',
      keyword: '#ff79c6',
      function: '#50fa7b',
      string: '#f1fa8c',
      number: '#bd93f9',
      comment: '#6272a4',
      operator: '#ff79c6'
    },
  },
  {
    id: 'monokai',
    name: 'Monokai',
    colors: {
      background: '#272822',
      foreground: '#f8f8f2',
      lineNumbersBg: '#272822',
      lineNumbersFg: '#90908a',
      border: '#3e3d32',
      keyword: '#f92672',
      function: '#66d9ef',
      string: '#e6db74',
      number: '#ae81ff',
      comment: '#75715e',
      operator: '#f92672'
    },
  },
];

export const INITIAL_DB_SETUP = `
CREATE TABLE Customers (
  customer_id INTEGER PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  city TEXT
);

-- Customers 1-7 have orders. Customers 8-10 do NOT have orders.
INSERT INTO Customers VALUES
(1, 'John', 'Doe', 'john.doe@example.com', 'New York'),
(2, 'Sara', 'Mills', 'sara.mills@example.com', 'Chicago'),
(3, 'Arun', 'Reddy', 'arun.reddy@example.com', 'Hyderabad'),
(4, 'Mike', 'Smith', 'mike.smith@example.com', 'London'),
(5, 'Emily', 'Davis', 'emily.davis@example.com', 'Toronto'),
(6, 'David', 'Wilson', 'david.wilson@example.com', 'Sydney'),
(7, 'Lisa', 'Taylor', 'lisa.taylor@example.com', 'Paris'),
(8, 'James', 'Anderson', 'james.anderson@example.com', 'Berlin'),
(9, 'Robert', 'Martinez', 'robert.martinez@example.com', 'Madrid'),
(10, 'Jennifer', 'White', 'jennifer.white@example.com', 'Tokyo');

CREATE TABLE Categories (
  category_id INTEGER PRIMARY KEY,
  category_name TEXT,
  description TEXT,
  tax_rate REAL
);

-- Categories 1,2,3,4,6,7 have products. Categories 5,8,9,10 have NO products.
INSERT INTO Categories VALUES
(1, 'Electronics', 'Gadgets and devices', 18.0),
(2, 'Clothing', 'Apparel for men and women', 12.0),
(3, 'Home & Kitchen', 'Appliances and decor', 15.0),
(4, 'Books', 'Fiction and non-fiction', 5.0),
(5, 'Toys', 'Games and dolls', 10.0),
(6, 'Sports', 'Equipment and gear', 12.0),
(7, 'Beauty', 'Cosmetics and skincare', 18.0),
(8, 'Automotive', 'Car accessories', 20.0),
(9, 'Groceries', 'Daily essentials', 0.0),
(10, 'Office Supplies', 'Stationery and furniture', 10.0);

CREATE TABLE Products (
  product_id INTEGER PRIMARY KEY,
  product_name TEXT,
  category_id INTEGER,
  unit_price REAL,
  stock INTEGER
);

-- Products 18 and 19 have NEVER been ordered.
INSERT INTO Products VALUES
(10, 'Laptop', 1, 1200.00, 20),
(11, 'Wireless Mouse', 1, 25.50, 150),
(12, 'Mechanical Keyboard', 1, 45.00, 90),
(13, 'Cotton T-Shirt', 2, 19.99, 200),
(14, 'Denim Jeans', 2, 49.99, 100),
(15, 'Blender', 3, 35.00, 50),
(16, 'Coffee Maker', 3, 89.99, 30),
(17, 'Sci-Fi Novel', 4, 15.00, 500),
(18, 'Tennis Racket', 6, 120.00, 15),
(19, 'Matte Lipstick', 7, 22.50, 80);

CREATE TABLE Orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER,
  order_date TEXT,
  total_amount REAL,
  status TEXT
);

-- Orders linked to Customers 1-7 only. Customer 1 and 2 have multiple orders.
INSERT INTO Orders VALUES
(101, 1, '2024-01-10', 1225.50, 'Completed'),
(102, 2, '2024-01-12', 65.00, 'Pending'),
(103, 1, '2024-01-15', 25.50, 'Completed'),
(104, 3, '2024-01-18', 35.00, 'Shipped'),
(105, 4, '2024-01-20', 15.00, 'Cancelled'),
(106, 5, '2024-01-22', 49.99, 'Completed'),
(107, 1, '2024-01-25', 45.00, 'Pending'),
(108, 6, '2024-01-28', 89.99, 'Shipped'),
(109, 7, '2024-01-30', 1200.00, 'Completed'),
(110, 2, '2024-02-01', 19.99, 'Processing');

CREATE TABLE OrderItems (
  item_id INTEGER PRIMARY KEY,
  order_id INTEGER,
  product_id INTEGER,
  quantity INTEGER,
  price REAL
);

-- Orders only contain products 10-17. Products 18 & 19 are unsold.
INSERT INTO OrderItems VALUES
(1, 101, 10, 1, 1200.00), -- Laptop
(2, 101, 11, 1, 25.50),   -- Mouse
(3, 102, 12, 1, 45.00),   -- Keyboard
(4, 102, 13, 1, 19.99),   -- T-Shirt
(5, 103, 11, 1, 25.50),   -- Mouse
(6, 104, 15, 1, 35.00),   -- Blender
(7, 105, 17, 1, 15.00),   -- Novel
(8, 106, 14, 1, 49.99),   -- Jeans
(9, 107, 12, 1, 45.00),   -- Keyboard
(10, 108, 16, 1, 89.99);  -- Coffee Maker
`;

export const DB_SCHEMA: TableSchema[] = [
  {
    tableName: 'Customers',
    columns: ['customer_id', 'first_name', 'last_name', 'email', 'city'],
    type: 'table',
  },
  {
    tableName: 'Orders',
    columns: ['order_id', 'customer_id', 'order_date', 'total_amount', 'status'],
    type: 'table',
  },
  {
    tableName: 'OrderItems',
    columns: ['item_id', 'order_id', 'product_id', 'quantity', 'price'],
    type: 'table',
  },
  {
    tableName: 'Products',
    columns: ['product_id', 'product_name', 'category_id', 'unit_price', 'stock'],
    type: 'table',
  },
  {
    tableName: 'Categories',
    columns: ['category_id', 'category_name', 'description', 'tax_rate'],
    type: 'table',
  },
];
