const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const authMiddleware = require('../middleware/authMiddleware');
const dataPath = path.join(__dirname, '../data/dummyData.json');

const getData = () => {
    return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
};

const saveData = (data) => {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};

// Get current month in YYYY-MM format
const getCurrentMonth = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
};

// Calculate spending for a particular budget
const calculateBudget = (budget, transactions) => {
    const currentMonth = getCurrentMonth();

    const spent = transactions
        .filter(transaction =>
            transaction.type === 'expense' &&
            String(transaction.category).trim().toLowerCase() ===
                budget.category.trim().toLowerCase() &&
            String(transaction.date).slice(0, 7) === currentMonth
        )
        .reduce((total, transaction) =>
            total + Number(transaction.amount || 0), 0
        );

    const limit = Number(budget.limit);
    const remaining = limit - spent;
    const percentage = limit > 0
        ? Number(((spent / limit) * 100).toFixed(2))
        : 0;

    return {
        id: budget.id,
        category: budget.category,
        limit,
        spent,
        remaining,
        percentage
    };
};

// Protect all budget routes
router.use(authMiddleware);

// Ensure users can access only their own budgets
router.use('/:userId', (req, res, next) => {
    if (Number(req.user.id) !== Number(req.params.userId)) {
        return res.status(403).json({
            message: 'You are not authorized to access this user data'
        });
    }

    next();
});

// ======================================
// BUDGET ANALYTICS API
// GET /api/budgets/:userId/analytics
// ======================================

router.get('/:userId/analytics', (req, res) => {
    try {
        const data = getData();

        const user = data.users.find(
            u => String(u.id) === req.params.userId
        );

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const budgets = user.budgets || [];
        const transactions = user.transactions || [];

        // Calculate spending for every budget category
        const categoryBreakdown = budgets.map(budget => {
            const calculated = calculateBudget(
                budget,
                transactions
            );

            let status = 'On Track';

            if (calculated.percentage > 100) {
                status = 'Over Budget';
            } else if (calculated.percentage >= 80) {
                status = 'Near Limit';
            }

            return {
                ...calculated,
                status
            };
        });

        // Calculate overall budget analytics
        const totalBudget = categoryBreakdown.reduce(
            (sum, item) => sum + item.limit, 0
        );

        const totalSpent = categoryBreakdown.reduce(
            (sum, item) => sum + item.spent, 0
        );

        const remainingBudget = totalBudget - totalSpent;

        const usagePercentage = totalBudget > 0
            ? Number(((totalSpent / totalBudget) * 100).toFixed(2))
            : 0;

        const overBudgetCount = categoryBreakdown.filter(
            item => item.status === 'Over Budget'
        ).length;

        return res.status(200).json({
            message: 'Budget analytics fetched successfully',

            month: getCurrentMonth(),

            analytics: {
                totalBudget,
                totalSpent,
                remainingBudget,
                usagePercentage,
                totalCategories: budgets.length,
                overBudgetCount
            },

            categoryBreakdown
        });

    } catch (error) {
        console.error('Budget analytics error:', error);

        return res.status(500).json({
            message: 'Failed to fetch budget analytics'
        });
    }
});

// GET ALL BUDGETS WITH AUTOMATIC SPENDING OVERVIEW
// GET /api/budgets/:userId

router.get('/:userId', (req, res) => {
    try {
        const data = getData();

        const user = data.users.find(
            u => String(u.id) === req.params.userId
        );

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const budgets = user.budgets || [];
        const transactions = user.transactions || [];

        const calculatedBudgets = budgets.map(budget =>
            calculateBudget(budget, transactions)
        );

        const totalBudget = calculatedBudgets.reduce(
            (sum, budget) => sum + budget.limit, 0
        );

        const totalSpent = calculatedBudgets.reduce(
            (sum, budget) => sum + budget.spent, 0
        );

        const remainingBudget = totalBudget - totalSpent;

        return res.status(200).json({
            month: getCurrentMonth(),
            overview: {
                totalBudget,
                totalSpent,
                remainingBudget,
                numberOfCategories: budgets.length
            },
            budgets: calculatedBudgets
        });

    } catch (error) {
        console.error('Get budgets error:', error);
        return res.status(500).json({
            message: 'Failed to fetch budgets'
        });
    }
});

// POST - ADD NEW BUDGET
// POST /api/budgets/:userId

router.post('/:userId', (req, res) => {
    try {
        const { category, limit } = req.body;

        if (
            typeof category !== 'string' ||
            !category.trim() ||
            limit === undefined
        ) {
            return res.status(400).json({
                message: 'Category and limit are required'
            });
        }

        if (!Number.isFinite(Number(limit)) || Number(limit) <= 0) {
            return res.status(400).json({
                message: 'Limit must be a positive number'
            });
        }

        const data = getData();

        const user = data.users.find(
            u => String(u.id) === req.params.userId
        );

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (!user.budgets) {
            user.budgets = [];
        }

        const newId = user.budgets.reduce(
            (max, budget) => Math.max(max, Number(budget.id) || 0), 0
        ) + 1;

        const newBudget = {
            id: newId,
            category: category.trim(),
            limit: Number(limit)
        };

        user.budgets.push(newBudget);
        saveData(data);

        return res.status(201).json({
            message: 'Budget created successfully',
            budget: calculateBudget(
                newBudget,
                user.transactions || []
            )
        });

    } catch (error) {
        console.error('Add budget error:', error);
        return res.status(500).json({
            message: 'Failed to create budget'
        });
    }
});

// PUT - UPDATE BUDGET
// PUT /api/budgets/:userId/:budgetId

router.put('/:userId/:budgetId', (req, res) => {
    try {
        const { category, limit } = req.body;

        const data = getData();

        const user = data.users.find(
            u => String(u.id) === req.params.userId
        );

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const budget = (user.budgets || []).find(
            b => String(b.id) === req.params.budgetId
        );

        if (!budget) {
            return res.status(404).json({
                message: 'Budget not found'
            });
        }

        if (category !== undefined) {
            if (typeof category !== 'string' || !category.trim()) {
                return res.status(400).json({
                    message: 'Invalid category'
                });
            }
            budget.category = category.trim();
        }

        if (limit !== undefined) {
            if (!Number.isFinite(Number(limit)) || Number(limit) <= 0) {
                return res.status(400).json({
                    message: 'Limit must be a positive number'
                });
            }
            budget.limit = Number(limit);
        }

        saveData(data);

        return res.status(200).json({
            message: 'Budget updated successfully',
            budget: calculateBudget(
                budget,
                user.transactions || []
            )
        });

    } catch (error) {
        console.error('Update budget error:', error);
        return res.status(500).json({
            message: 'Failed to update budget'
        });
    }
});

// DELETE - DELETE BUDGET
// DELETE /api/budgets/:userId/:budgetId

router.delete('/:userId/:budgetId', (req, res) => {
    try {
        const data = getData();

        const user = data.users.find(
            u => String(u.id) === req.params.userId
        );

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const budgets = user.budgets || [];

        const index = budgets.findIndex(
            b => String(b.id) === req.params.budgetId
        );

        if (index === -1) {
            return res.status(404).json({
                message: 'Budget not found'
            });
        }

        const deletedBudget = budgets.splice(index, 1)[0];

        saveData(data);

        return res.status(200).json({
            message: 'Budget deleted successfully',
            budget: deletedBudget
        });

    } catch (error) {
        console.error('Delete budget error:', error);
        return res.status(500).json({
            message: 'Failed to delete budget'
        });
    }
});

module.exports = router;
