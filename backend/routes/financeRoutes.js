
// backend/routes/financeRoutes.js

const express = require('express');
const router = express.Router();

const fs = require('fs');
const path = require('path');

// JSON file location
const dataPath = path.join(__dirname, '../data/dummyData.json');

// Function to read JSON data
const getData = () => {
  return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
};

// Function to save JSON data
const saveData = (data) => {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};


// 1. GET Finance Summary for a particular user
// GET /api/finance/:userId

router.get('/:userId', (req, res) => {

  const userId = Number(req.params.userId);
  const data = getData();

  const user = data.users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({
      message: 'User not found'
    });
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


// 2. POST Add Transaction for a particular user
// POST /api/finance/:userId/transactions

router.post('/:userId/transactions', (req, res) => {

  const userId = Number(req.params.userId);

  const { title, amount, type, category, date } = req.body;

  const data = getData();

  const user = data.users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({
      message: 'User not found'
    });
  }

  // Validate required fields
  if (
    !title ||
    amount === undefined ||
    amount === null ||
    !type ||
    !category ||
    !date
  ) {
    return res.status(400).json({
      message: 'Title, amount, type, category and date are required'
    });
  }

  // Validate transaction type
  if (!['income', 'expense'].includes(type)) {
    return res.status(400).json({
      message: "Type must be 'income' or 'expense'"
    });
  }

  // Validate amount
  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return res.status(400).json({
      message: 'Amount must be a valid positive number'
    });
  }

  // Generate unique transaction ID
  const allTransactions = data.users.flatMap(
    u => u.transactions || []
  );

  const newId = allTransactions.reduce(
    (max, t) => Math.max(max, Number(t.id) || 0), 0
  ) + 1;

  // Create new transaction
  const newTransaction = {
    id: newId,
    title,
    amount: Number(amount),
    type,
    category,
    date
  };

  // Initialize transactions array if required
  if (!Array.isArray(user.transactions)) {
    user.transactions = [];
  }

  // Add transaction to user's array
  user.transactions.push(newTransaction);

  // Save updated JSON file
  saveData(data);

  res.status(201).json({
    message: 'Transaction added successfully!',
    data: newTransaction
  });

});


// 3. GET All Transactions for a particular user
// GET /api/finance/:userId/transactions

router.get('/:userId/transactions', (req, res) => {

  const userId = Number(req.params.userId);
  const data = getData();

  const user = data.users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({
      message: 'User not found'
    });
  }

  res.status(200).json({
    message: 'Transactions fetched successfully!',
    transactions: user.transactions || []
  });

});


// 4. DELETE a particular transaction
// DELETE /api/finance/:userId/transactions/:transactionId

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

  // Remove the selected transaction
  user.transactions = userTransactions.filter(
    t => Number(t.id) !== transactionId
  );

  // Save updated JSON file
  saveData(data);

  res.status(200).json({
    message: 'Transaction deleted successfully!'
  });

});

// 5. PUT Update a particular transaction
// PUT /api/finance/:userId/transactions/:transactionId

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

  const userTransactions = user.transactions || [];

  const transaction = userTransactions.find(
    t => Number(t.id) === transactionId
  );

  if (!transaction) {
    return res.status(404).json({
      message: 'Transaction not found'
    });
  }

  // Validate required fields
  if (
    !title ||
    amount === undefined ||
    amount === null ||
    !type ||
    !category ||
    !date
  ) {
    return res.status(400).json({
      message: 'Title, amount, type, category and date are required'
    });
  }

  // Validate transaction type
  if (!['income', 'expense'].includes(type)) {
    return res.status(400).json({
      message: "Type must be 'income' or 'expense'"
    });
  }

  // Validate amount
  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return res.status(400).json({
      message: 'Amount must be a valid positive number'
    });
  }

  // Update transaction details
  transaction.title = title;
  transaction.amount = Number(amount);
  transaction.type = type;
  transaction.category = category;
  transaction.date = date;

  // Save updated JSON data
  saveData(data);

  res.status(200).json({
    message: 'Transaction updated successfully!',
    data: transaction
  });

});
module.exports = router;
