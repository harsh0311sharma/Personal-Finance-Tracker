// backend/routes/financeRoutes.js
const express = require('express');
const router = express.Router();
const { transactions } = require('../data/dummyData');

// 1. Kisi ek user ke saare Income, Expenses, Savings dekhein (GET /api/finance/:userId)
router.get('/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const userTransactions = transactions.filter(t => t.userId === userId);

  // Total calculate karna
  const totalIncome = userTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = userTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalSaving = userTransactions
    .filter(t => t.type === 'saving')
    .reduce((sum, t) => sum + t.amount, 0);

  res.status(200).json({
    summary: {
      totalIncome,
      totalExpense,
      totalSaving,
      remainingBalance: totalIncome - totalExpense - totalSaving
    },
    transactions: userTransactions
  });
});

// 2. Naya Income, Expense, ya Saving add karein (POST /api/finance/add)
router.post('/add', (req, res) => {
  const { userId, type, title, amount, date } = req.body;

  // Validation
  if (!userId || !type || !title || !amount) {
    return res.status(400).json({ message: 'userId, type, title, aur amount zaroori hain' });
  }

  // Check karein ki type sirf income, expense, ya saving ho
  if (!['income', 'expense', 'saving'].includes(type)) {
    return res.status(400).json({ message: "Type sirf 'income', 'expense', ya 'saving' hona chahiye" });
  }

  const newEntry = {
    id: transactions.length + 1,
    userId: parseInt(userId),
    type,
    title,
    amount: Number(amount),
    date: date || new Date().toISOString().split('T')[0]
  };

  transactions.push(newEntry);

  res.status(201).json({
    message: `${type} successfully added!`,
    data: newEntry
  });
});

module.exports = router;
