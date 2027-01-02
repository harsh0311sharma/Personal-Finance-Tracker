
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const fs = require('fs');
const path = require('path');

// JSON file location
const dataPath = path.join(__dirname, '../data/dummyData.json');

// Read JSON data
const getData = () => {
  return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
};

// Save JSON data
const saveData = (data) => {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};

// Find user
const findUser = (data, userId) => {
  return data.users.find(
    user => Number(user.id) === Number(userId)
  );
};

// Validate IDs
const isValidId = (id) => {
  return /^\d+$/.test(String(id)) && Number(id) > 0;
};

// Validate transaction
const isValidTransaction = (title, amount, type, category, date) => {
  const validTypes = ['income', 'expense', 'saving'];

  const validDate =
    typeof date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(date)) &&
    new Date(date).toISOString().slice(0, 10) === date;

  return (
    typeof title === 'string' &&
    title.trim().length > 0 &&
    typeof amount !== 'boolean' &&
    amount !== null &&
    amount !== undefined &&
    String(amount).trim() !== '' &&
    Number.isFinite(Number(amount)) &&
    Number(amount) > 0 &&
    validTypes.includes(type) &&
    typeof category === 'string' &&
    category.trim().length > 0 &&
    validDate
  );
};

// Protect all finance routes
router.use(authMiddleware);

// Check that users can access only their own data
router.use('/:userId', (req, res, next) => {
  if (Number(req.user.id) !== Number(req.params.userId)) {
    return res.status(403).json({
      message: 'You are not authorized to access this user data'
    });
  }

  next();
});

// ======================================
// DASHBOARD ANALYTICS API
// GET /api/finance/:userId/dashboard
// ======================================

router.get('/:userId/dashboard', (req, res) => {
  try {
    if (!isValidId(req.params.userId)) {
      return res.status(400).json({
        message: 'Invalid user ID'
      });
    }

    const userId = Number(req.params.userId);

    const data = getData();
    const user = findUser(data, userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const transactions = user.transactions || [];

    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalSaving = transactions
      .filter(t => t.type === 'saving')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const remainingBalance =
      totalIncome - totalExpense - totalSaving;

    return res.status(200).json({
      message: 'Dashboard analytics fetched successfully',

      dashboard: {
        totalIncome,
        totalExpense,
        totalSaving,
        remainingBalance,
        transactionCount: transactions.length
      }
    });

  } catch (error) {
    console.error('Dashboard analytics error:', error);

    return res.status(500).json({
      message: 'Unable to fetch dashboard analytics'
    });
  }
});

// ======================================
// MONTHLY ANALYTICS API
// GET /api/finance/:userId/monthly-analytics
// ======================================

router.get('/:userId/monthly-analytics', (req, res) => {
  try {
    if (!isValidId(req.params.userId)) {
      return res.status(400).json({
        message: 'Invalid user ID'
      });
    }

    const userId = Number(req.params.userId);

    const data = getData();
    const user = findUser(data, userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const transactions = user.transactions || [];

    const monthlyData = {};

    transactions.forEach(transaction => {
      const month = transaction.date.slice(0, 7);

      if (!monthlyData[month]) {
        monthlyData[month] = {
          month,
          totalIncome: 0,
          totalExpense: 0,
          totalSaving: 0,
          transactionCount: 0
        };
      }

      const amount = Number(transaction.amount);

      if (transaction.type === 'income') {
        monthlyData[month].totalIncome += amount;
      } else if (transaction.type === 'expense') {
        monthlyData[month].totalExpense += amount;
      } else if (transaction.type === 'saving') {
        monthlyData[month].totalSaving += amount;
      }

      monthlyData[month].transactionCount++;
    });

    const monthlyAnalytics = Object.values(monthlyData)
      .sort((a, b) => a.month.localeCompare(b.month))
      .map(item => ({
        ...item,
        remainingBalance:
          item.totalIncome -
          item.totalExpense -
          item.totalSaving
      }));

    return res.status(200).json({
      message: 'Monthly analytics fetched successfully',
      monthlyAnalytics
    });

  } catch (error) {
    console.error('Monthly analytics error:', error);

    return res.status(500).json({
      message: 'Unable to fetch monthly analytics'
    });
  }
});

// ======================================
// CATEGORY-WISE EXPENSE ANALYTICS API
// GET /api/finance/:userId/category-analytics
// ======================================

router.get('/:userId/category-analytics', (req, res) => {
  try {
    if (!isValidId(req.params.userId)) {
      return res.status(400).json({
        message: 'Invalid user ID'
      });
    }

    const userId = Number(req.params.userId);
    const data = getData();
    const user = findUser(data, userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const transactions = user.transactions || [];

    const categoryTotals = {};

    transactions
      .filter(t => t.type === 'expense')
      .forEach(transaction => {
        const category = transaction.category;
        const amount = Number(transaction.amount);

        if (!categoryTotals[category]) {
          categoryTotals[category] = 0;
        }

        categoryTotals[category] += amount;
      });

    const categoryAnalytics = Object.entries(categoryTotals)
      .map(([category, totalExpense]) => ({
        category,
        totalExpense
      }))
      .sort((a, b) => b.totalExpense - a.totalExpense);

    return res.status(200).json({
      message: 'Category analytics fetched successfully',
      categoryAnalytics
    });

  } catch (error) {
    console.error('Category analytics error:', error);

    return res.status(500).json({
      message: 'Unable to fetch category analytics'
    });
  }
});

// ======================================
// RECENT TRANSACTIONS API
// GET /api/finance/:userId/recent-transactions
// ======================================

router.get('/:userId/recent-transactions', (req, res) => {
  try {
    if (!isValidId(req.params.userId)) {
      return res.status(400).json({
        message: 'Invalid user ID'
      });
    }

    const userId = Number(req.params.userId);
    const data = getData();
    const user = findUser(data, userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const transactions = user.transactions || [];

    // Sort transactions by date, newest first
    const recentTransactions = [...transactions]
      .sort((a, b) => {
        return new Date(b.date) - new Date(a.date);
      })
      .slice(0, 5);

    return res.status(200).json({
      message: 'Recent transactions fetched successfully',
      count: recentTransactions.length,
      recentTransactions
    });

  } catch (error) {
    console.error('Recent transactions error:', error);

    return res.status(500).json({
      message: 'Unable to fetch recent transactions'
    });
  }
});
// ======================================
// DASHBOARD OVERVIEW API
// GET /api/finance/:userId/overview
// ======================================

router.get('/:userId/overview', (req, res) => {
  try {
    if (!isValidId(req.params.userId)) {
      return res.status(400).json({
        message: 'Invalid user ID'
      });
    }

    const userId = Number(req.params.userId);
    const data = getData();
    const user = findUser(data, userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const transactions = user.transactions || [];

    // 1. Overall financial summary
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalSaving = transactions
      .filter(t => t.type === 'saving')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const remainingBalance =
      totalIncome - totalExpense - totalSaving;

    // 2. Monthly analytics
    const monthlyData = {};

    transactions.forEach(t => {
      const month = t.date.slice(0, 7);

      if (!monthlyData[month]) {
        monthlyData[month] = {
          month,
          totalIncome: 0,
          totalExpense: 0,
          totalSaving: 0
        };
      }

      if (t.type === 'income') {
        monthlyData[month].totalIncome += Number(t.amount);
      } else if (t.type === 'expense') {
        monthlyData[month].totalExpense += Number(t.amount);
      } else if (t.type === 'saving') {
        monthlyData[month].totalSaving += Number(t.amount);
      }
    });

    const monthlyAnalytics = Object.values(monthlyData)
      .sort((a, b) => a.month.localeCompare(b.month));

    // 3. Category-wise expense analytics
    const categoryTotals = {};

    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const category = t.category;

        categoryTotals[category] =
          (categoryTotals[category] || 0) + Number(t.amount);
      });

    const categoryAnalytics = Object.entries(categoryTotals)
      .map(([category, totalExpense]) => ({
        category,
        totalExpense
      }))
      .sort((a, b) => b.totalExpense - a.totalExpense);

    // 4. Recent 5 transactions
    const recentTransactions = [...transactions]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    return res.status(200).json({
      message: 'Dashboard overview fetched successfully',

      overview: {
        totalIncome,
        totalExpense,
        totalSaving,
        remainingBalance,
        transactionCount: transactions.length
      },

      monthlyAnalytics,
      categoryAnalytics,
      recentTransactions
    });

  } catch (error) {
    console.error('Dashboard overview error:', error);

    return res.status(500).json({
      message: 'Unable to fetch dashboard overview'
    });
  }
});

// ======================================
// 1. GET FINANCE SUMMARY
// GET /api/finance/:userId
// ======================================

router.get('/:userId', (req, res) => {
  try {
    if (!isValidId(req.params.userId)) {
      return res.status(400).json({
        message: 'Invalid user ID'
      });
    }

    const userId = Number(req.params.userId);
    const data = getData();
    const user = findUser(data, userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const transactions = user.transactions || [];

    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalSaving = transactions
      .filter(t => t.type === 'saving')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    return res.status(200).json({
      summary: {
        totalIncome,
        totalExpense,
        totalSaving,
        remainingBalance: totalIncome - totalExpense - totalSaving
      },
      transactions
    });

  } catch (error) {
    console.error('Finance summary error:', error);

    return res.status(500).json({
      message: 'Unable to fetch finance summary'
    });
  }
});

// ======================================
// 2. POST ADD TRANSACTION
// POST /api/finance/:userId/transactions
// ======================================

router.post('/:userId/transactions', (req, res) => {
  try {
    if (!isValidId(req.params.userId)) {
      return res.status(400).json({
        message: 'Invalid user ID'
      });
    }

    const userId = Number(req.params.userId);
    const { title, amount, type, category, date } = req.body || {};

    const data = getData();
    const user = findUser(data, userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    if (!isValidTransaction(title, amount, type, category, date)) {
      return res.status(400).json({
        message: 'Please provide valid transaction details'
      });
    }

    const allTransactions = data.users.flatMap(
      u => u.transactions || []
    );

    const newId = allTransactions.reduce(
      (max, t) => Math.max(max, Number(t.id) || 0),
      0
    ) + 1;

    const newTransaction = {
      id: newId,
      title: title.trim(),
      amount: Number(amount),
      type,
      category: category.trim(),
      date
    };

    if (!Array.isArray(user.transactions)) {
      user.transactions = [];
    }

    user.transactions.push(newTransaction);
    saveData(data);

    return res.status(201).json({
      message: 'Transaction added successfully!',
      data: newTransaction
    });

  } catch (error) {
    console.error('Add transaction error:', error);

    return res.status(500).json({
      message: 'Unable to add transaction'
    });
  }
});

// ======================================
// 3. GET ALL TRANSACTIONS
// GET /api/finance/:userId/transactions
// ======================================

router.get('/:userId/transactions', (req, res) => {
  try {
    if (!isValidId(req.params.userId)) {
      return res.status(400).json({
        message: 'Invalid user ID'
      });
    }

    const userId = Number(req.params.userId);
    const data = getData();
    const user = findUser(data, userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    return res.status(200).json({
      message: 'Transactions fetched successfully!',
      transactions: user.transactions || []
    });

  } catch (error) {
    console.error('Get transactions error:', error);

    return res.status(500).json({
      message: 'Unable to fetch transactions'
    });
  }
});

// ======================================
// 4. DELETE TRANSACTION
// DELETE /api/finance/:userId/transactions/:transactionId
// ======================================

router.delete('/:userId/transactions/:transactionId', (req, res) => {
  try {
    if (
      !isValidId(req.params.userId) ||
      !isValidId(req.params.transactionId)
    ) {
      return res.status(400).json({
        message: 'Invalid user ID or transaction ID'
      });
    }

    const userId = Number(req.params.userId);
    const transactionId = Number(req.params.transactionId);

    const data = getData();
    const user = findUser(data, userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const transactions = user.transactions || [];

    const transactionExists = transactions.some(
      t => Number(t.id) === transactionId
    );

    if (!transactionExists) {
      return res.status(404).json({
        message: 'Transaction not found'
      });
    }

    user.transactions = transactions.filter(
      t => Number(t.id) !== transactionId
    );

    saveData(data);

    return res.status(200).json({
      message: 'Transaction deleted successfully!'
    });

  } catch (error) {
    console.error('Delete transaction error:', error);

    return res.status(500).json({
      message: 'Unable to delete transaction'
    });
  }
});

// ======================================
// 5. UPDATE TRANSACTION
// PUT /api/finance/:userId/transactions/:transactionId
// ======================================

router.put('/:userId/transactions/:transactionId', (req, res) => {
  try {
    if (
      !isValidId(req.params.userId) ||
      !isValidId(req.params.transactionId)
    ) {
      return res.status(400).json({
        message: 'Invalid user ID or transaction ID'
      });
    }

    const userId = Number(req.params.userId);
    const transactionId = Number(req.params.transactionId);

    const { title, amount, type, category, date } = req.body || {};

    const data = getData();
    const user = findUser(data, userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const transactions = user.transactions || [];

    const transaction = transactions.find(
      t => Number(t.id) === transactionId
    );

    if (!transaction) {
      return res.status(404).json({
        message: 'Transaction not found'
      });
    }

    if (!isValidTransaction(title, amount, type, category, date)) {
      return res.status(400).json({
        message: 'Please provide valid transaction details'
      });
    }

    transaction.title = title.trim();
    transaction.amount = Number(amount);
    transaction.type = type;
    transaction.category = category.trim();
    transaction.date = date;

    saveData(data);

    return res.status(200).json({
      message: 'Transaction updated successfully!',
      data: transaction
    });

  } catch (error) {
    console.error('Update transaction error:', error);

    return res.status(500).json({
      message: 'Unable to update transaction'
    });
  }
});

module.exports = router;
