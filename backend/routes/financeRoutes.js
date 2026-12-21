
const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/dummyData.json');

// Read JSON data
const getData = () => {
  return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
};

// Save JSON data
const saveData = (data) => {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};


// ==========================================
// GET: Fetch user finance summary
// ==========================================

router.get('/:userId', (req, res) => {
  const userId = Number(req.params.userId);
  const data = getData();

  const user = data.users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const userTransactions = user.transactions || [];

  const totalIncome = userTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = userTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalSaving = userTransactions
    .filter(t => t.type === 'saving')
    .reduce((sum, t) => sum + Number(t.amount), 0);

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


// ==========================================
// POST: Add new transaction
// ==========================================

router.post('/:userId/transactions', (req, res) => {
  const userId = Number(req.params.userId);

  const { title, amount, type, category, date } = req.body;

  const data = getData();

  const user = data.users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  if (!title || amount === undefined || amount === null || !type || !category || !date) {
    return res.status(400).json({
      message: 'Title, amount, type, category and date are required'
    });
  }

  if (!['income', 'expense'].includes(type)) {
    return res.status(400).json({
      message: "Type must be 'income' or 'expense'"
    });
  }

  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return res.status(400).json({
      message: 'Amount must be a valid positive number'
    });
  }

  const allTransactions = data.users.flatMap(u => u.transactions || []);

  const newId = allTransactions.reduce(
    (max, t) => Math.max(max, Number(t.id) || 0),
    0
  ) + 1;

  const newTransaction = {
    id: newId,
    title,
    amount: Number(amount),
    type,
    category,
    date
  };

  if (!Array.isArray(user.transactions)) {
    user.transactions = [];
  }

  user.transactions.push(newTransaction);

  saveData(data);

  res.status(201).json({
    message: 'Transaction added successfully!',
    data: newTransaction
  });
});


// ==========================================
// GET: Fetch all user transactions
// ==========================================

router.get('/:userId/transactions', (req, res) => {
  const userId = Number(req.params.userId);

  const data = getData();

  const user = data.users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.status(200).json({
    message: 'Transactions fetched successfully!',
    transactions: user.transactions || []
  });
});


// ==========================================
// PUT: Update existing transaction
// ==========================================

router.put('/:userId/transactions/:transactionId', (req, res) => {
  const userId = Number(req.params.userId);
  const transactionId = Number(req.params.transactionId);

  const { title, amount, type, category, date } = req.body;

  const data = getData();

  const user = data.users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({
      message: 'User not found'
    });
  }

  const transaction = (user.transactions || []).find(
    t => Number(t.id) === transactionId
  );

  if (!transaction) {
    return res.status(404).json({
      message: 'Transaction not found'
    });
  }

  if (!title || amount === undefined || amount === null || !type || !category || !date) {
    return res.status(400).json({
      message: 'Title, amount, type, category and date are required'
    });
  }

  if (!['income', 'expense'].includes(type)) {
    return res.status(400).json({
      message: "Type must be 'income' or 'expense'"
    });
  }

  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return res.status(400).json({
      message: 'Amount must be a valid positive number'
    });
  }

  transaction.title = title;
  transaction.amount = Number(amount);
  transaction.type = type;
  transaction.category = category;
  transaction.date = date;

  saveData(data);

  res.status(200).json({
    message: 'Transaction updated successfully!',
    data: transaction
  });
});


// ==========================================
// DELETE: Delete transaction
// ==========================================

router.delete('/:userId/transactions/:transactionId', (req, res) => {
  const userId = Number(req.params.userId);
  const transactionId = Number(req.params.transactionId);

  const data = getData();

  const user = data.users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({
      message: 'User not found'
    });
  }

  const userTransactions = user.transactions || [];

  const transactionExists = userTransactions.some(
    t => Number(t.id) === transactionId
  );

  if (!transactionExists) {
    return res.status(404).json({
      message: 'Transaction not found'
    });
  }

  user.transactions = userTransactions.filter(
    t => Number(t.id) !== transactionId
  );

  saveData(data);

  res.status(200).json({
    message: 'Transaction deleted successfully!'
  });
});


module.exports = router;
