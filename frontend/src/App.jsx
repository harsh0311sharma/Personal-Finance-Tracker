
import Sidebar from "./components/Sidebar.jsx";
import SummaryCard from "./components/SummaryCard";
import Navbar from "./components/Navbar.jsx";
import Login from "./components/Login.jsx";
import "./App.css";
import { useState } from "react";
import dashboardData from "./data/dashboardData.json";

function App() {
  const [isLogin, setLogin] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = dashboardData.find((item) => item.name === "Harsh");

  const summaryData = [
    {
      id: 1,
      title: "Total Income",
      amount: user.total_income,
      type: "income",
    },
    {
      id: 2,
      title: "Total Expenses",
      amount: user.total_expense,
      type: "expense",
    },
    {
      id: 3,
      title: "Net Balance",
      amount: user.total_income - user.total_expense,
      type: "balance",
    },
    {
      id: 4,
      title: "Savings",
      amount: user.total_savings,
      type: "balance",
    },
  ];

  if (!isLogin) {
    return <Login onLogin={() => setLogin(true)} />;
  }

  return (
    <div className="app-layout">

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      <main className="main-content">
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <div className="dashboard">
          <div className="summary-grid">
            {summaryData.map((item) => (
              <SummaryCard
                key={item.id}
                title={item.title}
                amount={`₹${item.amount.toLocaleString("en-IN")}`}
                type={item.type}
              />
            ))}
          </div>
        </div>
      </main>

    </div>
  );
}

export default App;
