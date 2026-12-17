// backend/data/dummyData.js

const users = [
  { id: 1, name: 'Madhura', email: 'madhura@example.com', password: 'password123' },
  { id: 2, name: 'Harsh', email: 'harsh@example.com', password: 'password123' },
  { id: 3, name: 'Aarav', email: 'aarav@example.com', password: 'password123' },
  { id: 4, name: 'Priya', email: 'priya@example.com', password: 'password123' },
  { id: 5, name: 'Rohan', email: 'rohan@example.com', password: 'password123' },
  { id: 6, name: 'Sneha', email: 'sneha@example.com', password: 'password123' },
  { id: 7, name: 'Vikram', email: 'vikram@example.com', password: 'password123' },
  { id: 8, name: 'Ananya', email: 'ananya@example.com', password: 'password123' },
  { id: 9, name: 'Karan', email: 'karan@example.com', password: 'password123' },
  { id: 10, name: 'Neha', email: 'neha@example.com', password: 'password123' }
];

// Har transaction mein userId hoga taaki pata chale kis user ka data hai
const transactions = [
  { id: 1, userId: 1, type: 'income', title: 'Internship Stipend', amount: 15000, date: '2026-12-01' },
  { id: 2, userId: 1, type: 'expense', title: 'Groceries', amount: 2500, date: '2026-12-05' },
  { id: 3, userId: 1, type: 'saving', title: 'Emergency Fund', amount: 5000, date: '2026-12-10' },
  { id: 4, userId: 2, type: 'income', title: 'Freelance Project', amount: 20000, date: '2026-12-02' },
  { id: 5, userId: 2, type: 'expense', title: 'Internet Bill', amount: 1000, date: '2026-12-06' }
];

module.exports = { users, transactions };
