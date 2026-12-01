import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import api from "../api";
import { DashboardError, DashboardLoading } from "./DashboardFeedback";
import PieChart from "./PieChart";

export default function ExpenseBreakdown({ revision }) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const version = `${revision}:${attempt}`;
  useEffect(() => {
    const controller = new AbortController();
    api.get("/api/transaction-stats/", { signal: controller.signal, timeout: 12_000 })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResult({ version, rows: data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ version, failed: true });
      });
    return () => controller.abort();
  }, [version]);

  if (result?.version !== version) return <DashboardLoading label="Loading expense breakdown" />;
  if (result.failed) return <DashboardError onRetry={() => setAttempt((value) => value + 1)}>
    Could not load the expense breakdown.
  </DashboardError>;
  if (!result.rows.length) return <PieChart transactions={[]} currency="" />;

  const currencies = new Map();
  for (const row of result.rows) {
    if (!currencies.has(row.currency)) currencies.set(row.currency, []);
    currencies.get(row.currency).push({ category: row.category_label, amount: row.amount });
  }
  return <section className="expense-breakdown" aria-label="Expense breakdown">
    {Array.from(currencies, ([currency, rows]) => <PieChart key={currency} transactions={rows} currency={currency} />)}
  </section>;
}

ExpenseBreakdown.propTypes = { revision: PropTypes.number.isRequired };
