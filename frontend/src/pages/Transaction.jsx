
import { useState, useEffect } from "react";
import "./Transaction.css";

function Transaction({ userId }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const initialFormData = {
    title: "",
    amount: "",
    type: "expense",
    category: "Food",
    date: "",
    description: "",
  };

  const [formData, setFormData] = useState(initialFormData);

  // Fetch transactions from backend
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `http://localhost:5000/api/finance/${userId}/transactions`
      );

      if (!response.ok) {
        throw new Error("Unable to fetch transactions");
      }

      const data = await response.json();
      setTransactions(data.transactions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch transactions when component loads
  useEffect(() => {
    if (userId) {
      fetchTransactions();
    }
  }, [userId]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Open add modal
  const handleAdd = () => {
    setEditingId(null);
    setFormData(initialFormData);
    setIsModalOpen(true);
  };

  // Open edit modal
  const handleEdit = (transaction) => {
    setEditingId(transaction.id);

    setFormData({
      title: transaction.title,
      amount: String(transaction.amount),
      type: transaction.type,
      category: transaction.category,
      date: transaction.date,
      description: transaction.description || "",
    });

    setIsModalOpen(true);
  };

  // Delete transaction
  const handleDelete = async (id) => {
  try {
    const response = await fetch(
      `http://localhost:5000/api/finance/${userId}/transactions/${id}`,
      {
        method: "DELETE",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to delete transaction");
    }

    await fetchTransactions();
  } catch (err) {
    setError(err.message);
  }
};

  // Add or update transaction
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const transactionData = {
        ...formData,
        amount: Number(formData.amount),
      };

      const url = editingId !== null
        ? `http://localhost:5000/api/finance/${userId}/transactions/${editingId}`
        : `http://localhost:5000/api/finance/${userId}/transactions`;

      const response = await fetch(url, {
        method: editingId !== null ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(transactionData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save transaction");
      }

      setFormData(initialFormData);
      setEditingId(null);
      setIsModalOpen(false);

      await fetchTransactions();

    } catch (err) {
      setError(err.message);
    }
  };

  // Calculate totals
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + Number(item.amount), 0);

  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  const netBalance = totalIncome - totalExpense;

  // Format currency
  const formatAmount = (amount) =>
    Number(amount).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  return (
    <div className="transaction-page">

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

      {error && <p className="error-message">{error}</p>}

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

      <div className="transaction-history">
        <h2>Transaction History</h2>

        {loading ? (
          <p>Loading transactions...</p>
        ) : transactions.length === 0 ? (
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
                          item.type === "income"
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
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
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
