
const express = require("express");
const router = express.Router();

const fs = require("fs");
const path = require("path");

// JSON database location
const dataPath = path.join(__dirname, "../data/dummyData.json");

// Read database
const getData = () => {
  return JSON.parse(fs.readFileSync(dataPath, "utf8"));
};

// Save database
const saveData = (data) => {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};

// Find user
const findUser = (data, userId) => {
  return data.users.find(
    (user) => Number(user.id) === Number(userId)
  );
};

// Validate transaction
const isValidTransaction = (title, amount, type, category, date) => {
  return (
    typeof title === "string" &&
    title.trim().length > 0 &&
    amount !== undefined &&
    amount !== null &&
    Number.isFinite(Number(amount)) &&
    Number(amount) > 0 &&
    ["income", "expense", "saving"].includes(type) &&
    typeof category === "string" &&
    category.trim().length > 0 &&
    typeof date === "string" &&
    date.trim().length > 0
  );
};


// ======================================
// 1. GET FINANCE SUMMARY
// GET /api/finance/:userId
// ======================================

router.get("/:userId", (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const data = getData();

    const user = findUser(data, userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const transactions = user.transactions || [];

    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalSaving = transactions
      .filter((t) => t.type === "saving")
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
    console.error("Finance summary error:", error);

    return res.status(500).json({
      message: "Unable to fetch finance summary"
    });
  }
});


// ======================================
// 2. ADD TRANSACTION
// POST /api/finance/:userId/transactions
// ======================================

router.post("/:userId/transactions", (req, res) => {
  try {
    const userId = Number(req.params.userId);

    const { title, amount, type, category, date } = req.body;

    const data = getData();
    const user = findUser(data, userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    if (!isValidTransaction(title, amount, type, category, date)) {
      return res.status(400).json({
        message: "Please provide valid transaction details"
      });
    }

    const allTransactions = data.users.flatMap(
      (u) => u.transactions || []
    );

    const newId =
      allTransactions.reduce(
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
      message: "Transaction added successfully!",
      data: newTransaction
    });

  } catch (error) {
    console.error("Add transaction error:", error);

    return res.status(500).json({
      message: "Unable to add transaction"
    });
  }
});


// ======================================
// 3. GET ALL TRANSACTIONS
// GET /api/finance/:userId/transactions
// ======================================

router.get("/:userId/transactions", (req, res) => {
  try {
    const userId = Number(req.params.userId);

    const data = getData();
    const user = findUser(data, userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    return res.status(200).json({
      message: "Transactions fetched successfully!",
      transactions: user.transactions || []
    });

  } catch (error) {
    console.error("Get transactions error:", error);

    return res.status(500).json({
      message: "Unable to fetch transactions"
    });
  }
});


// ======================================
// 4. DELETE TRANSACTION
// DELETE /api/finance/:userId/transactions/:transactionId
// ======================================

router.delete(
  "/:userId/transactions/:transactionId",
  (req, res) => {
    try {
      const userId = Number(req.params.userId);
      const transactionId = Number(req.params.transactionId);

      const data = getData();
      const user = findUser(data, userId);

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      const transactions = user.transactions || [];

      const transactionExists = transactions.some(
        (t) => Number(t.id) === transactionId
      );

      if (!transactionExists) {
        return res.status(404).json({
          message: "Transaction not found"
        });
      }

      user.transactions = transactions.filter(
        (t) => Number(t.id) !== transactionId
      );

      saveData(data);

      return res.status(200).json({
        message: "Transaction deleted successfully!"
      });

    } catch (error) {
      console.error("Delete transaction error:", error);

      return res.status(500).json({
        message: "Unable to delete transaction"
      });
    }
  }
);


// ======================================
// 5. UPDATE TRANSACTION
// PUT /api/finance/:userId/transactions/:transactionId
// ======================================

router.put(
  "/:userId/transactions/:transactionId",
  (req, res) => {
    try {
      const userId = Number(req.params.userId);
      const transactionId = Number(req.params.transactionId);

      const { title, amount, type, category, date } = req.body;

      const data = getData();
      const user = findUser(data, userId);

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      const transactions = user.transactions || [];

      const transaction = transactions.find(
        (t) => Number(t.id) === transactionId
      );

      if (!transaction) {
        return res.status(404).json({
          message: "Transaction not found"
        });
      }

      if (!isValidTransaction(title, amount, type, category, date)) {
        return res.status(400).json({
          message: "Please provide valid transaction details"
        });
      }

      transaction.title = title.trim();
      transaction.amount = Number(amount);
      transaction.type = type;
      transaction.category = category.trim();
      transaction.date = date;

      saveData(data);

      return res.status(200).json({
        message: "Transaction updated successfully!",
        data: transaction
      });

    } catch (error) {
      console.error("Update transaction error:", error);

      return res.status(500).json({
        message: "Unable to update transaction"
      });
    }
  }
);

module.exports = router;
