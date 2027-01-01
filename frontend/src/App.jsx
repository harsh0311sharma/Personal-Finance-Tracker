
import Sidebar from "./components/Sidebar.jsx";
import SummaryCard from "./components/SummaryCard";
import Navbar from "./components/Navbar.jsx";
import Login from "./components/Login.jsx";
import Register from "./components/Register.jsx";
import Transaction from "./pages/Transaction.jsx";
import Budgets from "./pages/Budgets.jsx";

import "./App.css";
import { useState, useEffect } from "react";

function App() {
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [financeData, setFinanceData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState("dashboard");

  // Fetch financial data after login
  useEffect(() => {
    if (!loggedInUser) return;

    const fetchFinanceData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `http://localhost:5000/api/finance/${loggedInUser.id}`
        );

        if (!response.ok) {
          throw new Error("Unable to fetch financial data");
        }

        const data = await response.json();
        setFinanceData(data);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFinanceData();
  }, [loggedInUser,currentPage]);

  // Registration page
  if (!loggedInUser && showRegister) {
    return (
      <Register
        onShowLogin={() => setShowRegister(false)}
        onRegistered={(email) => {
          setRegisteredEmail(email);
          setShowRegister(false);
        }}
      />
    );
  }

  // Login page
  if (!loggedInUser) {
    return (
      <Login
        onLogin={(user) => {
          setLoggedInUser(user);
          setCurrentPage("dashboard");
        }}
        onShowRegister={() => setShowRegister(true)}
        initialEmail={registeredEmail}
      />
    );
  }

  if (loading) return <h2>Loading your dashboard...</h2>;
  if (error) return <h2>{error}</h2>;
  if (!financeData) return <h2>No financial data available.</h2>;

  const summary = financeData.summary || {};
  const transactions = financeData.transactions || [];

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const summaryData = [
    {
      id: 1,
      title: "Total Income",
      amount: summary.totalIncome,
      type: "income",
    },
    {
      id: 2,
      title: "Total Expenses",
      amount: summary.totalExpense,
      type: "expense",
    },
    {
      id: 3,
      title: "Net Balance",
      amount: summary.remainingBalance,
      type: "balance",
    },
    {
      id: 4,
      title: "Savings",
      amount: summary.totalSaving,
      type: "savings",
    },
  ];

  // Show latest five transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="app-layout">

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNavigate={setCurrentPage}
        currentPage={currentPage}
      />

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      <main className="main-content">

        <Navbar
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          userName={loggedInUser.name}
        />

        {/* DASHBOARD */}
        {currentPage === "dashboard" && (
          <div className="dashboard">

            <div className="dashboard-heading">
              <h1>Dashboard</h1>
              <p>Welcome back, {loggedInUser.name}! Here's your financial overview.</p>
            </div>

            {/* SUMMARY CARDS */}
            <div className="summary-grid">
              {summaryData.map((item) => (
                <SummaryCard
                  key={item.id}
                  title={item.title}
                  amount={formatCurrency(item.amount)}
                  type={item.type}
                />
              ))}
            </div>

            {/* RECENT TRANSACTIONS */}
            <section className="recent-transactions">

              <div className="recent-transactions-header">
                <div>
                  <h2>Recent Transactions</h2>
                  <p>Your latest financial activity</p>
                </div>

                <button
                  className="view-all-btn"
                  onClick={() => setCurrentPage("transactions")}
                >
                  View All
                </button>
              </div>

              {recentTransactions.length === 0 ? (
                <div className="empty-transactions">
                  <h3>No transactions yet</h3>
                  <p>Your recent transactions will appear here.</p>
                  <button
                    onClick={() => setCurrentPage("transactions")}
                  >
                    Add Transaction
                  </button>
                </div>
              ) : (
                <div className="transaction-table-wrapper">
                  <table className="dashboard-transaction-table">
                    <thead>
                      <tr>
                        <th>Transaction</th>
                        <th>Category</th>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Amount</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentTransactions.map((transaction) => (
                        <tr key={transaction.id}>
                          <td>{transaction.title}</td>
                          <td>{transaction.category}</td>
                          <td>
                            {new Date(
                              `${transaction.date}T00:00:00`
                            ).toLocaleDateString("en-IN")}
                          </td>
                          <td>
                            <span className={`transaction-type ${transaction.type}`}>
                              {transaction.type}
                            </span>
                          </td>
                          <td className={`transaction-amount ${transaction.type}`}>
                            {transaction.type === "expense" ? "-" : "+"}
                            {formatCurrency(transaction.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

            </section>
          </div>
        )}

        {/* TRANSACTIONS PAGE */}
        {currentPage === "transactions" && (
          <Transaction userId={loggedInUser.id} />
        )}

        {/* BUDGETS PAGE */}
        {currentPage === "budgets" && (
          <Budgets userId={loggedInUser.id} />
        )}

      </main>
    </div>
  );
}

export default App;
