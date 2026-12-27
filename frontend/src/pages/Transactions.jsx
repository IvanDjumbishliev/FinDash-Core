import { useState, useEffect, useRef } from "react";
import { FiChevronLeft, FiChevronRight, FiLayers } from "react-icons/fi";
import api from "../api";
import { DashboardError, DashboardLoading } from "../components/DashboardFeedback";
import CategoryManager from "../components/CategoryManager";
import PDFEnter from "../components/PDFEnter";
import ExpenseBreakdown from "../components/ExpenseBreakdown";
import TransactionList from "../components/TransactionList";
import TransactionForm from "../components/TransactionForm";
import "../styles/pages/Transactions.css";

const PAGE_SIZE = 25;

export default function Transactions() {
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState(false);
  const [offset, setOffset] = useState(0);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [filterQuery, setFilterQuery] = useState("");
  const [direction, setDirection] = useState("all");
  const deletePending = useRef(false);
  const version = `${offset}:${revision}`;
  const current = result?.version === version ? result : null;

  useEffect(() => {
    const controller = new AbortController();
    api.get("/api/transactions/", {
      params: { ordering: "-timestamp,-id", limit: PAGE_SIZE, offset },
      signal: controller.signal, timeout: 12_000,
    }).then(({ data }) => {
      if (controller.signal.aborted) return;
      if (offset && offset >= data.count) setOffset(Math.max(0, Math.floor((data.count - 1) / PAGE_SIZE) * PAGE_SIZE));
      else setResult({ version, data });
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ version, failed: true });
    });
    return () => controller.abort();
  }, [offset, version]);

  useEffect(() => {
    const controller = new AbortController();
    api.get("/api/categories/", { signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) { setCategories(data); setCategoryError(false); }
    }).catch(() => { if (!controller.signal.aborted) setCategoryError(true); });
    return () => controller.abort();
  }, [revision]);

  async function reassign(id, category) {
    try {
      await api.patch(`/api/transaction/${id}/`, { category });
      setNotice("Transaction category updated.");
      refresh();
    } catch {
      setNotice("Could not change the category. Try again.");
    }
  }

  function refresh() {
    setRevision((value) => value + 1);
  }

  async function handleDelete(id) {
    if (deletePending.current) return;
    deletePending.current = true;
    setDeleting(true);
    try {
      await api.delete(`/api/transaction/${id}/`, { timeout: 12_000 });
      setNotice("Transaction deleted.");
      refresh();
    } catch {
      setNotice("Could not delete the transaction. Try again.");
    } finally {
      deletePending.current = false;
      setDeleting(false);
    }
  }

  return (
    <div className="transactions-page dashboard-shell">
      <header className="page-hero transactions-hero">
        <div>
          <span className="eyebrow">02 / Statement &amp; Spend Ledger</span>
          <h1>Transactions &amp; categories</h1>
          <p>Log manual entries, import bank statements with duplicate protection, and maintain custom rules.</p>
        </div>
        <div className="dash-actions transaction-import">
          <PDFEnter categories={categories} onImported={() => { setOffset(0); refresh(); }} />
        </div>
      </header>

      <div className="transactions-container">
        <aside className="form-sidebar">
          {categoryError && <DashboardError onRetry={refresh}>Could not load custom categories.</DashboardError>}
          <TransactionForm categories={categories} onTransactionAdded={() => { setOffset(0); refresh(); }} />
          <CategoryManager categories={categories} onChange={refresh} />
        </aside>

        <main className="transactions-main">
          <div className="transactions-content dash-panel">
            <p className="dash-notice" role="status">{notice}</p>
            {!current ? <DashboardLoading label="Loading transactions" /> : current.failed
              ? <DashboardError onRetry={refresh}>Could not load transactions.</DashboardError>
              : current.data.results.length ? <>
                <TransactionList
                  categories={categories}
                  onReassign={reassign}
                  transactions={current.data.results}
                  handleDelete={handleDelete}
                  deleting={deleting}
                  totalCount={current.data.count}
                  filterQuery={filterQuery}
                  onFilterQueryChange={setFilterQuery}
                  direction={direction}
                  onDirectionChange={setDirection}
                />
                <nav className="transaction-pagination dash-actions" aria-label="Transaction pages">
                  <button type="button" className="dash-button" disabled={!offset}
                    onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>
                    <FiChevronLeft aria-hidden="true" /> Previous
                  </button>
                  <span className="transaction-page-indicator tabular-nums">
                    {offset + 1}–{offset + current.data.results.length} of {current.data.count}
                  </span>
                  <button type="button" className="dash-button" disabled={!current.data.next}
                    onClick={() => setOffset(offset + PAGE_SIZE)}>
                    Next <FiChevronRight aria-hidden="true" />
                  </button>
                </nav>
              </> : (
                <div className="transactions-empty-state">
                  <div className="dash-panel-header">
                    <span className="dash-icon"><FiLayers aria-hidden="true" /></span>
                    <h2>All Transactions</h2>
                  </div>
                  <p className="dash-empty">Record a transaction or import a statement to get started.</p>
                </div>
              )}
          </div>

          <ExpenseBreakdown revision={revision} />
        </main>
      </div>
    </div>
  );
}
