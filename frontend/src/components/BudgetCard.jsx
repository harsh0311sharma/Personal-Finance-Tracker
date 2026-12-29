
import React from "react";
import "./BudgetCard.css";

const BudgetCard = ({
  category,
  limit,
  spent,
  onEdit,
  onDelete
}) => {

  const percentage = limit > 0
    ? (spent / limit) * 100
    : 0;

  const progressWidth = Math.min(percentage, 100);

  const progressColor =
    percentage >= 80 ? "#EF4444" :
    percentage >= 50 ? "#F59E0B" :
    "#22C55E";

  const remaining = limit - spent;

  return (
    <div className="budget-card">

      <div className="budget-card-header">
        <h3>{category}</h3>

        <div className="budget-card-actions">
          <button
            onClick={onEdit}
            className="edit-budget-btn"
          >
            Edit
          </button>

          <button
            onClick={onDelete}
            className="delete-budget-btn"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="budget-amount">
        <h2>₹{spent.toLocaleString("en-IN")}</h2>
        <p>of ₹{limit.toLocaleString("en-IN")}</p>
      </div>

      <div className="budget-progress">
        <div
          className="budget-progress-fill"
          style={{
            width: `${progressWidth}%`,
            backgroundColor: progressColor
          }}
        ></div>
      </div>

      <div className="budget-card-footer">
        <span>{percentage.toFixed(1)}% used</span>

        <span className={remaining < 0 ? "over-budget" : ""}>
          {remaining < 0
            ? `₹${Math.abs(remaining).toLocaleString("en-IN")} over budget`
            : `₹${remaining.toLocaleString("en-IN")} remaining`}
        </span>
      </div>

    </div>
  );
};

export default BudgetCard;
