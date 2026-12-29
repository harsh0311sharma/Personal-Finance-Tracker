// backend/server.js
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const financeRoutes = require('./routes/financeRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Health check route
app.get('/', (req, res) => {
  res.send('Backend server is running properly!');
});

// Connect Routes
app.use('/api/auth', authRoutes);       // Login & Users APIs
app.use('/api/finance', financeRoutes); // Income, Expense & Saving APIs
app.use('/api/budgets', budgetRoutes);

// Start the server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
