
import React, { useState } from "react";
import "./Budgets.css";

import BudgetCard from "../components/BudgetCard";
import BudgetOverview from "../components/BudgetOverview";

const Budgets = () => {

  const [budgets, setBudgets] = useState([
    {
      id: 1,
      category: "Food & Dining",
      limit: 5000,
      spent: 2500
    }
  ]);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState("");

  // Calculate overview
  const totalBudget = budgets.reduce(
    (total, budget) => total + budget.limit, 0
  );

  const totalSpent = budgets.reduce(
    (total, budget) => total + budget.spent, 0
  );

  const remainingBudget = totalBudget - totalSpent;

  // Open modal for adding
  const openAddModal = () => {
    setEditingId(null);
    setCategory("");
    setLimit("");
    setShowModal(true);
  };

  // Open modal for editing
  const openEditModal = (budget) => {
    setEditingId(budget.id);
    setCategory(budget.category);
    setLimit(String(budget.limit));
    setShowModal(true);
  };

  // Add or update budget
  const handleSubmit = (e) => {
    e.preventDefault();

    const amount = Number(limit);
    const cleanCategory = category.trim();

    if (!cleanCategory || !Number.isFinite(amount) || amount <= 0) {
      return;
    }

    // Prevent duplicate categories
    const duplicate = budgets.some(
      (budget) =>
        budget.category.toLowerCase() === cleanCategory.toLowerCase() &&
        budget.id !== editingId
    );

    if (duplicate) {
      alert("This budget category already exists!");
      return;
    }

    if (editingId !== null) {

      // Update existing budget
      setBudgets((previousBudgets) =>
        previousBudgets.map((budget) =>
          budget.id === editingId
            ? {
                ...budget,
                category: cleanCategory,
                limit: amount
              }
            : budget
        )
      );

    } else {

      // Add new budget
      const newBudget = {
        id: Date.now(),
        category: cleanCategory,
        limit: amount,
        spent: 0
      };

      setBudgets((previousBudgets) => [
        ...previousBudgets,
        newBudget
      ]);
    }

    closeModal();
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setCategory("");
    setLimit("");
  };

  // Delete budget
  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this budget?"
    );

    if (confirmed) {
      setBudgets((previousBudgets) =>
        previousBudgets.filter((budget) => budget.id !== id)
      );
    }
  };

  return (
    <div className="budgets-page">

      {/* Header */}
      <div className="budgets-header">
        <div className="header-text">
          <h1>My Budgets</h1>
          <p>Track and manage your monthly spending limits.</p>
        </div>

        <button onClick={openAddModal}>
          + Add Budget
        </button>
      </div>

      {/* Overview */}
      <div className="budget-overview-grid">

        <BudgetOverview
          title="Total Budget"
          amount={`₹${totalBudget.toLocaleString("en-IN")}`}
        />

        <BudgetOverview
          title="Total Spent"
          amount={`₹${totalSpent.toLocaleString("en-IN")}`}
        />

        <BudgetOverview
          title="Remaining Budget"
          amount={`₹${remainingBudget.toLocaleString("en-IN")}`}
        />

        <BudgetOverview
          title="Categories"
          amount={budgets.length}
        />

      </div>

      {/* Budget Cards */}
      <div className="budget-cards-grid">

        {budgets.map((budget) => (
          <BudgetCard
            key={budget.id}
            category={budget.category}
            limit={budget.limit}
            spent={budget.spent}
            onEdit={() => openEditModal(budget)}
            onDelete={() => handleDelete(budget.id)}
          />
        ))}

      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="budget-modal-overlay">

          <div className="budget-modal">

            <div className="budget-modal-header">
              <h2>
                {editingId !== null ? "Edit Budget" : "Add New Budget"}
              </h2>

              <button
                type="button"
                className="close-modal"
                onClick={closeModal}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>Category Name</label>

              <input
                type="text"
                placeholder="e.g. Food, Travel, Shopping"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              />

              <label>Monthly Budget Limit (₹)</label>

              <input
                type="number"
                placeholder="Enter budget amount"
                min="1"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                required
              />

              <div className="budget-modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button type="submit" className="save-budget-btn">
                  {editingId !== null ? "Save Changes" : "Add Budget"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
};

export default Budgets;
