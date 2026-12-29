
import Sidebar from "./components/Sidebar.jsx";
import SummaryCard from "./components/SummaryCard";
import Navbar from "./components/Navbar.jsx";
import Login from "./components/Login.jsx";
import Register from "./components/Register.jsx";
import Transaction from "./pages/Transaction.jsx";

import "./App.css";
import { useState, useEffect } from "react";
import Budgets from "./pages/Budgets.jsx";

function App() {
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [financeData, setFinanceData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState("dashboard");

  // Fetch financial data after successful login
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
  }, [loggedInUser]);

  // Show registration page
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

  // Show login page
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

  const summaryData = [
    {
      id: 1,
      title: "Total Income",
      amount: financeData.summary.totalIncome,
      type: "income",
    },
    {
      id: 2,
      title: "Total Expenses",
      amount: financeData.summary.totalExpense,
      type: "expense",
    },
    {
      id: 3,
      title: "Net Balance",
      amount: financeData.summary.remainingBalance,
      type: "balance",
    },
    {
      id: 4,
      title: "Savings",
      amount: financeData.summary.totalSaving,
      type: "balance",
    },
  ];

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

        {currentPage === "dashboard" && (
          <div className="dashboard">
            <div className="summary-grid">

              {summaryData.map((item) => (
                <SummaryCard
                  key={item.id}
                  title={item.title}
                  amount={`₹${Number(item.amount).toLocaleString("en-IN")}`}
                  type={item.type}
                />
              ))}

            </div>
          </div>
        )}

        {currentPage === "transactions" && (
          <Transaction userId={loggedInUser.id} />
        )}
       {currentPage === "budgets" && (
  <Budgets />
)}
      </main>
      
    </div>
  );
}

export default App;
