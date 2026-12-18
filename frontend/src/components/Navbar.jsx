
import "./Navbar.css";
import bell from "../assets/bell.svg";

const Navbar = ({ onMenuClick, userName }) => {
  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          className="menu-toggle"
          onClick={onMenuClick}
          aria-label="Toggle sidebar"
        >
          ☰
        </button>

        <div className="welcome">
          <h2>Welcome back, {userName}!</h2>
          <p>Here's your financial overview for today.</p>
        </div>
      </div>

      <div className="actions">
        <img src={bell} alt="Notifications" />

        <div className="profile">
          {userName?.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
