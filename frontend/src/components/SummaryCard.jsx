
import "./SummaryCard.css";

import incomeIcon from "../assets/income.svg";
import expenseIcon from "../assets/expense.svg";
import balanceIcon from "../assets/balance.svg";
import savingsIcon from "../assets/savings.svg";

const SummaryCard = ({ title, amount, type }) => {

  const icons = {
    income: incomeIcon,
    expense: expenseIcon,
    balance: balanceIcon,
    savings: savingsIcon,
  };

  return (
    <div className={`summary-card ${type}`}>

      <div className="summary-card-top">
        <h2>{title}</h2>

        <div className="summary-icon">
          <img src={icons[type]} alt={`${title} icon`} />
        </div>
      </div>

      <h1>{amount}</h1>

    </div>
  );
};

export default SummaryCard;
