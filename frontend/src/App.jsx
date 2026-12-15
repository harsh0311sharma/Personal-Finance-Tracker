import Sidebar from "./components/Sidebar.jsx";
import SummaryCard from "./components/SummaryCard";
import Navbar from "./components/Navbar.jsx";
import Login from "./components/Login.jsx";
import "./App.css";
import { useState } from "react";

function App() {
  const[isLogin,setLogin] = useState(false)
  if(!isLogin){
    return <Login onLogin={()=> setLogin(true)}/>
  }
  return (
   
    <div className="app-layout">
      <Sidebar />
      
      <main className="main-content">
        <Navbar />

        <div className="dashboard">
          <div className="summary-grid">
            <SummaryCard title="Total Income" amount="₹25,000" type="income" />
            <SummaryCard title="Total Expenses" amount="₹10,000" type="expense" />
            <SummaryCard title="Net Balance" amount="₹15,000" type="balance" />
            <SummaryCard title="Savings" amount="₹5,000" type="balance" />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
