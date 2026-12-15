import React from 'react'
import "./Navbar.css"
import bell from "../assets/bell.svg"
const Navbar = () => {
  return (
    <header className='navbar'>
        {/* Welcome message */}
        <div className='welcome'>
         <h2>Welcome back, Harsh!</h2>
        <p>Here's your financial overview for today.</p>    
         </div>
         <div className='actions'>
            <img src={bell} alt="bell" />
            <div className="profile">
  H
</div>
         </div>
        

    </header>
  )
}

export default Navbar
