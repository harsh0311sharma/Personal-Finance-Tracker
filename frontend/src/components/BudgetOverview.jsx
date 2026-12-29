import React from 'react'
import "./BudgetOverview.css";
const BudgetOverview = ({title,amount}) => {
  return (
    <div className='budget-overview-card'>
      <h3>{title}</h3>
      <h4>{amount}</h4>
    </div>
  )
}

export default BudgetOverview
