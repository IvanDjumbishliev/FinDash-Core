import PropTypes from "prop-types";
import { FiArrowDownLeft, FiArrowUpRight, FiLayers, FiSearch, FiTrash2 } from "react-icons/fi";
import { categoryLabel } from "../categories";
import CategoryOptions from "./CategoryOptions";
import "../styles/components/TransactionList.css";

const stampFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

function TransactionList({
  transactions,
  handleDelete,
  categories,
  onReassign,
  deleting = false,
  totalCount,
  filterQuery = "",
  onFilterQueryChange,
  direction = "all",
  onDirectionChange,
}) {
  const normalizedQuery = filterQuery.trim().toLowerCase();
  const visibleTransactions = transactions.filter((transaction) => {
    const numericAmount = Number(transaction.amount);
    const isPositive = Number.isFinite(numericAmount) && numericAmount > 0;
    if (direction === "inflow" && !isPositive) return false;
    if (direction === "outflow" && isPositive) return false;
    if (!normalizedQuery) return true;
    const resolvedCategory = categoryLabel(transaction.category, categories);
    const haystack = [
      transaction.particulars,
      transaction.merchant,
      transaction.category,
      transaction.category_label,
      resolvedCategory,
      transaction.currency,
      String(transaction.amount ?? ""),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  return (
    <div className="transaction-ledger">
      <header className="dash-panel-header transaction-ledger-header">
        <span className="dash-icon"><FiLayers aria-hidden="true" /></span>
        <h2>All Transactions</h2>
        {typeof totalCount === "number" && (
          <span className="transaction-count-pill tabular-nums">{totalCount} recorded</span>
        )}
      </header>

      {onFilterQueryChange && onDirectionChange && (
        <div className="transaction-toolbar">
          <div className="transaction-filter-search">
            <FiSearch aria-hidden="true" />
            <input
              type="text"
              aria-label="Filter visible transactions"
              placeholder="Filter merchant, note, or category…"
              value={filterQuery}
              onChange={(event) => onFilterQueryChange(event.target.value)}
            />
          </div>
          <div className="transaction-direction-pills" role="group" aria-label="Filter direction">
            {[
              ["all", "All"],
              ["outflow", "Outflows"],
              ["inflow", "Inflows"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className="transaction-filter-pill"
                aria-pressed={direction === key}
                onClick={() => onDirectionChange(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {visibleTransactions.length === 0 ? (
        <p className="dash-empty">No transactions on this page match your filter.</p>
      ) : (
        <ul className="transaction-list">
          {visibleTransactions.map((transaction, index) => {
            const numericAmount = Number(transaction.amount);
            const isPositive = Number.isFinite(numericAmount) && numericAmount > 0;
            const title = transaction.particulars || transaction.merchant || "Recorded transaction";
            const showMerchantSub = Boolean(transaction.merchant && transaction.particulars && transaction.merchant !== transaction.particulars);

            return (
              <li
                key={transaction.id}
                className="transaction-item stagger-item"
                style={{ "--stagger": Math.min(index, 8) }}
              >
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
      )}
    </div>
  );
}

TransactionList.propTypes = {
  transactions: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.number.isRequired,
    amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    currency: PropTypes.string,
    category: PropTypes.string,
    category_label: PropTypes.string,
    merchant: PropTypes.string,
    particulars: PropTypes.string,
    timestamp: PropTypes.string,
  })).isRequired,
  categories: PropTypes.array,
  onReassign: PropTypes.func.isRequired,
  handleDelete: PropTypes.func.isRequired,
  deleting: PropTypes.bool,
  totalCount: PropTypes.number,
  filterQuery: PropTypes.string,
  onFilterQueryChange: PropTypes.func,
  direction: PropTypes.string,
  onDirectionChange: PropTypes.func,
};

export default TransactionList;
