export const dateQuestions = [
  {
    id: 1,
    title: "Orders in January",
    description: "Select all orders placed in January 2024 (hint: use LIKE '2024-01%')."
  },
  {
    id: 2,
    title: "Orders After Date",
    description: "Find all orders placed after '2024-01-20'."
  },
  {
    id: 3,
    title: "Format Order Date",
    description: "Select order_id and display the order_date as 'YYYY/MM/DD' (requires SQLite strftime)."
  },
  {
    id: 4,
    title: "Latest Order",
    description: "Find the most recent order_date in the Orders table."
  },
  {
    id: 5,
    title: "Count Orders by Day",
    description: "Count how many orders were placed on each distinct order_date."
  },
  {
    id: 6,
    title: "Orders in Range",
    description: "Find orders placed between '2024-01-10' and '2024-01-25'."
  },
  {
    id: 7,
    title: "Year Extraction",
    description: "Select the order_id and the year part of the order_date (hint: strftime('%Y', order_date))."
  },
  {
    id: 8,
    title: "Oldest Order",
    description: "Find the order_id and date of the oldest order in the system."
  }
];