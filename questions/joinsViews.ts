export const joinsViewsQuestions = [
  {
    id: 1,
    title: "Product Categories",
    description: "List all product names along with their category name (Inner Join Products and Categories)."
  },
  {
    id: 2,
    title: "Customer Orders",
    description: "Show the order_id, order_date, and the first_name of the customer who placed the order."
  },
  {
    id: 3,
    title: "Order Items Details",
    description: "List the order_id, product_name, and quantity for all items in the OrderItems table."
  },
  {
    id: 4,
    title: "All Customers & Orders",
    description: "List all customers and their order_ids, including customers who have not placed any orders (Left Join)."
  },
  {
    id: 5,
    title: "Unsold Products",
    description: "Find products that have never been ordered (Left Join Products with OrderItems and check for NULL)."
  },
  {
    id: 6,
    title: "Category Stock Levels",
    description: "List category names and the total stock of products in that category (Join Categories and Products)."
  },
  {
    id: 7,
    title: "Create High Value View",
    description: "Create a VIEW named 'HighValueOrders' that displays order_id and total_amount for orders above $100."
  },
  {
    id: 8,
    title: "Create Customer View",
    description: "Create a VIEW named 'CustomerEmails' that simply lists first_name, last_name, and email."
  }
];