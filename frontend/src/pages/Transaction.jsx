
import { useState } from "react";
import "./Transaction.css";

function Transaction() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const initialFormData = {
    title: "",
    amount: "",
    type: "Expense",
    category: "Food",
    date: "",
    description: "",
  };

  const [formData, setFormData] = useState(initialFormData);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Open modal for adding a transaction
  const handleAdd = () => {
    setEditingId(null);
    setFormData(initialFormData);
    setIsModalOpen(true);
  };

  // Open modal with existing transaction details
  const handleEdit = (transaction) => {
    setEditingId(transaction.id);

    setFormData({
      title: transaction.title,
      amount: String(transaction.amount),
      type: transaction.type,
      category: transaction.category,
      date: transaction.date,
      description: transaction.description,
    });

    setIsModalOpen(true);
  };

  // Delete transaction
  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (confirmDelete) {
      setTransactions((prevTransactions) =>
        prevTransactions.filter((item) => item.id !== id)
      );
    }
  };

  // Add or update transaction
  const handleSubmit = (e) => {
    e.preventDefault();

    const transactionData = {
      ...formData,
      amount: Number(formData.amount),
    };

    if (editingId !== null) {
      // Update existing transaction
      setTransactions((prevTransactions) =>
        prevTransactions.map((item) =>
          item.id === editingId
            ? { ...item, ...transactionData }
            : item
        )
      );
    } else {
      // Add new transaction
      const newTransaction = {
        id: Date.now(),
        ...transactionData,
      };

      setTransactions((prevTransactions) => [
        ...prevTransactions,
        newTransaction,
      ]);
    }

    // Reset form and close modal
    setFormData(initialFormData);
    setEditingId(null);
    setIsModalOpen(false);
  };

  // Calculate totals
  const totalIncome = transactions
    .filter((item) => item.type === "Income")
    .reduce((total, item) => total + item.amount, 0);

  const totalExpense = transactions
    .filter((item) => item.type === "Expense")
    .reduce((total, item) => total + item.amount, 0);

  const netBalance = totalIncome - totalExpense;

  // Format currency
  const formatAmount = (amount) =>
    amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  return (
    <div className="transaction-page">

      {/* Header */}
      <div className="transaction-header">
        <div>
          <h1>Transactions</h1>
          <p>Manage your income and expenses</p>
        </div>

        <button
          className="add-transaction-btn"
          onClick={handleAdd}
        >
          + Add Transaction
        </button>
      </div>

      {/* Summary Cards */}
      <div className="transaction-summary">

        <div className="transaction-summary-card">
          <p>Total Income</p>
          <h2 className="income-text">
            {formatAmount(totalIncome)}
          </h2>
        </div>

        <div className="transaction-summary-card">
          <p>Total Expenses</p>
          <h2 className="expense-text">
            {formatAmount(totalExpense)}
          </h2>
        </div>

        <div className="transaction-summary-card">
          <p>Net Balance</p>
          <h2>{formatAmount(netBalance)}</h2>
        </div>

      </div>

      {/* Transaction History */}
      <div className="transaction-history">
        <h2>Transaction History</h2>

        {transactions.length === 0 ? (
          <p className="empty-message">
            No transactions yet. Click Add Transaction to get started.
          </p>
        ) : (
          <div className="transaction-table-wrapper">
            <table className="transaction-table">

              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((item) => (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>{item.category}</td>
                    <td>{item.date}</td>

                    <td>
                      <span
                        className={
                          item.type === "Income"
                            ? "income-badge"
                            : "expense-badge"
                        }
                      >
                        {item.type}
                      </span>
                    </td>

                    <td>{formatAmount(item.amount)}</td>

                    <td>
                      <div className="transaction-actions">
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="transaction-modal">

            <div className="modal-header">
              <div>
                <h2>
                  {editingId !== null
                    ? "Edit Transaction"
                    : "Add Transaction"}
                </h2>

                <p>Enter your transaction details</p>
              </div>

              <button
                type="button"
                className="close-modal-btn"
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingId(null);
                  setFormData(initialFormData);
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label>Transaction Title</label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g. Monthly Salary"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Amount (₹)</label>
                <input
                  type="number"
                  name="amount"
                  placeholder="Enter amount"
                  value={formData.amount}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label>Transaction Type</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                >
                  <option value="Income">Income</option>
                  <option value="Expense">Expense</option>
                </select>
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                >
                  <option value="Food">Food</option>
                  <option value="Salary">Salary</option>
                  <option value="Freelance">Freelance</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Transport">Transport</option>
                  <option value="Bills">Bills</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description (Optional)</label>
                <textarea
                  name="description"
                  placeholder="Add some details..."
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingId(null);
                    setFormData(initialFormData);
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="submit-transaction-btn"
                >
                  {editingId !== null
                    ? "Update Transaction"
                    : "Add Transaction"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Transaction;
