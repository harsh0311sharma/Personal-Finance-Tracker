import React from 'react'
import "./Sidebar.css"
import piggy from "../assets/piggy.svg";
const Sidebar = () => {
  return (
    <aside className='sidebar'>
        {/*Brand*/}
        <div className="sidebar-brand">
            <img src={piggy} alt="FinanceTrack logo" />
            <h2>Finance<span>Tracker</span></h2>
        </div>
        {/* Navigation */}
        <nav className="sidebar-nav">
        <a href="" className="nav-link active">Dashboard</a>
        <a href="" className="nav-link ">Transactions</a>
        <a href="" className="nav-link ">Budgets</a>
        <a href="" className="nav-link ">Analytics</a>
        <a href="" className="nav-link ">Settings</a>
        </nav>
    
    {/* Profile */}
      <div className="sidebar-profile">
        <h3>Harsh</h3>
        <p>Personal Account</p>
      </div>
    </aside>
  )
}

export default Sidebar
