import PropTypes from "prop-types";
import { FiArrowDownLeft, FiArrowUpRight, FiLayers, FiTrash2 } from "react-icons/fi";
import CategoryOptions from "./CategoryOptions";
import "../styles/components/TransactionList.css";

const stampFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

function TransactionList({ transactions, handleDelete, categories, onReassign, deleting = false, totalCount }) {
  return (
    <div className="transaction-ledger">
      <header className="dash-panel-header transaction-ledger-header">
        <span className="dash-icon"><FiLayers aria-hidden="true" /></span>
        <h2>All Transactions</h2>
        {typeof totalCount === "number" && (
          <span className="transaction-count-pill tabular-nums">{totalCount} recorded</span>
        )}
      </header>

      <ul className="transaction-list">
        {transactions.map((transaction) => {
          const numericAmount = Number(transaction.amount);
          const isPositive = Number.isFinite(numericAmount) && numericAmount > 0;
          const title = transaction.particulars || transaction.merchant || "Recorded transaction";
          const showMerchantSub = Boolean(transaction.merchant && transaction.particulars && transaction.merchant !== transaction.particulars);

          return (
            <li key={transaction.id} className="transaction-item">
              <div className="transaction-lead">
                <span className="transaction-direction" data-positive={isPositive || undefined} aria-hidden="true">
                  {isPositive ? <FiArrowDownLeft /> : <FiArrowUpRight />}
                </span>
                <div className="transaction-details">
                  <strong className="transaction-title">{title}</strong>
                  <div className="transaction-meta">
                    {showMerchantSub && <span className="transaction-merchant-chip">{transaction.merchant}</span>}
                    <time dateTime={transaction.timestamp}>
                      {stampFormat.format(new Date(transaction.timestamp))}
                    </time>
                  </div>
                </div>
              </div>

              <div className="transaction-controls">
                <label className="transaction-category-picker">
                  <span className="dash-sr-only">Category</span>
                  <select
                    aria-label={`Category for transaction ${transaction.id}`}
                    value={transaction.category}
                    onChange={(event) => onReassign(transaction.id, event.target.value)}
                  >
                    <CategoryOptions categories={categories} />
                  </select>
                </label>

                <span className="transaction-amount tabular-nums" data-positive={isPositive || undefined}>
                  {transaction.amount} {transaction.currency}
                </span>

                <button
                  type="button"
                  className="delete-btn"
                  disabled={deleting}
                  onClick={() => handleDelete(transaction.id)}
                >
                  <FiTrash2 aria-hidden="true" /> Delete
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

TransactionList.propTypes = {
  transactions: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.number.isRequired,
    amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    currency: PropTypes.string,
    category: PropTypes.string,
    merchant: PropTypes.string,
    particulars: PropTypes.string,
    timestamp: PropTypes.string,
  })).isRequired,
  categories: PropTypes.array,
  onReassign: PropTypes.func.isRequired,
  handleDelete: PropTypes.func.isRequired,
  deleting: PropTypes.bool,
  totalCount: PropTypes.number,
};

export default TransactionList;
