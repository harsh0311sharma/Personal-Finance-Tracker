
import "./Sidebar.css";
import piggy from "../assets/piggy.svg";

const Sidebar = ({ isOpen, onClose }) => {
  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>

      <div className="sidebar-brand">
        <img src={piggy} alt="FinanceTrack logo" />
        <h2>Finance<span>Tracker</span></h2>
      </div>

      <nav className="sidebar-nav">
        <a href="#" className="nav-link active" onClick={onClose}>
          Dashboard
        </a>

        <a href="#" className="nav-link" onClick={onClose}>
          Transactions
        </a>

        <a href="#" className="nav-link" onClick={onClose}>
          Budgets
        </a>

        <a href="#" className="nav-link" onClick={onClose}>
          Analytics
        </a>

        <a href="#" className="nav-link" onClick={onClose}>
          Settings
        </a>
      </nav>

      <div className="sidebar-profile">
        <h3>Harsh</h3>
        <p>Personal Account</p>
      </div>

    </aside>
  );
};

export default Sidebar;
