
import "./Sidebar.css";
import piggy from "../assets/piggy.svg";

import dashboard from "../assets/dashboard.svg";
import transactions from "../assets/transactions.svg";
import budgets from "../assets/budgets.svg";
import analytics from "../assets/analytics.svg";
import settings from "../assets/settings.svg";

const Sidebar = ({ isOpen, onClose, onNavigate, currentPage }) => {
  const navItems = [
    { label: "Dashboard", page: "dashboard", icon: dashboard },
    { label: "Transactions", page: "transactions", icon: transactions },
    { label: "Budgets", page: "budgets", icon: budgets },
    { label: "Analytics", page: "analytics", icon: analytics },
    { label: "Settings", page: "settings", icon: settings },
  ];

  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      <div className="sidebar-brand">
        <img src={piggy} alt="FinanceTrack logo" />
        <h2>
          Finance<span>Tracker</span>
        </h2>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <button
            key={item.page}
            className={`nav-link ${
              currentPage === item.page ? "active" : ""
            }`}
            onClick={() => {
              onNavigate(item.page);
              onClose();
            }}
          >
            <img src={item.icon} alt="" className="nav-icon" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-profile">
        <h3>Harsh</h3>
        <p>Personal Account</p>
      </div>
    </aside>
  );
};

export default Sidebar;
