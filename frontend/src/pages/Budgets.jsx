
import React, { useState, useEffect, useCallback } from "react";
import "./Budgets.css";

import BudgetCard from "../components/BudgetCard";
import BudgetOverview from "../components/BudgetOverview";

const API_URL = "http://localhost:5000/api/budgets";

const Budgets = ({ userId }) => {

  // Budget data
  const [budgets, setBudgets] = useState([]);

  // UI states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Form states
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState("");

  // Fetch budgets from backend
  const fetchBudgets = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/${userId}`);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch budgets");
      }

      setBudgets(data.budgets || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Fetch budgets when component loads
  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  // Calculate overview
  const totalBudget = budgets.reduce(
    (total, budget) => total + Number(budget.limit || 0),
    0
  );

  const totalSpent = budgets.reduce(
    (total, budget) => total + Number(budget.spent || 0),
    0
  );

  const remainingBudget = totalBudget - totalSpent;

  // Open modal for adding
  const openAddModal = () => {
    setEditingId(null);
    setCategory("");
    setLimit("");
    setError("");
    setShowModal(true);
  };

  // Open modal for editing
  const openEditModal = (budget) => {
    setEditingId(budget.id);
    setCategory(budget.category);
    setLimit(String(budget.limit));
    setError("");
    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setCategory("");
    setLimit("");
  };

  // Add or update budget
  const handleSubmit = async (e) => {
    e.preventDefault();

    const amount = Number(limit);
    const cleanCategory = category.trim();

    if (
      !cleanCategory ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setError("Please enter a valid category and budget amount.");
      return;
    }

    // Prevent duplicate categories
    const duplicate = budgets.some(
      (budget) =>
        budget.category.toLowerCase() === cleanCategory.toLowerCase() &&
        String(budget.id) !== String(editingId)
    );

    if (duplicate) {
      setError("This budget category already exists!");
      return;
    }

    try {
      setSaving(true);
      setError("");

      let response;

      if (editingId !== null) {

        // Update existing budget
        response = await fetch(
          `${API_URL}/${userId}/${editingId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              category: cleanCategory,
              limit: amount,
            }),
          }
        );

      } else {

        // Add new budget
        response = await fetch(
          `${API_URL}/${userId}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              category: cleanCategory,
              limit: amount,
            }),
          }
        );
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save budget");
      }

      // Close modal and fetch updated data
      closeModal();
      await fetchBudgets();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete budget
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this budget?"
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setError("");

      const response = await fetch(
        `${API_URL}/${userId}/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete budget");
      }

      // Refresh budgets after deletion
      await fetchBudgets();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="budgets-page">
        <h2>Loading budgets...</h2>
      </div>
    );
  }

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

      {/* Error message */}
      {error && (
        <p role="alert" style={{ color: "red" }}>
          {error}
        </p>
      )}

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

        {budgets.length > 0 ? (

          budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              category={budget.category}
              limit={budget.limit}
              spent={budget.spent}
              onEdit={() => openEditModal(budget)}
              onDelete={() => handleDelete(budget.id)}
            />
          ))

        ) : (

          <p>No budgets available. Click "+ Add Budget" to create one.</p>

        )}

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
                disabled={saving}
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
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-budget-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Save Changes"
                    : "Add Budget"}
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
