
import "./Sidebar.css";
import piggy from "../assets/piggy.svg";

const Sidebar = ({ isOpen, onClose, onNavigate, currentPage }) => {
  const navItems = [
    { label: "Dashboard", page: "dashboard" },
    { label: "Transactions", page: "transactions" },
    { label: "Budgets", page: "budgets" },
    { label: "Analytics", page: "analytics" },
    { label: "Settings", page: "settings" },
  ];

  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      <div className="sidebar-brand">
        <img src={piggy} alt="FinanceTrack logo" />
        <h2>Finance<span>Tracker</span></h2>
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
            {item.label}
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
