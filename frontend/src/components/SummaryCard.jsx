
import "./SummaryCard.css";

const SummaryCard = ({ title, amount, type }) => {
  return (
    <div className={`summary-card ${type}`}>
      <h2>{title}</h2>
      <h1>{amount}</h1>
    </div>
  );
};

export default SummaryCard;
