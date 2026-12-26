import { useState } from "react";
import PropTypes from "prop-types";
import { FiPlusCircle } from "react-icons/fi";
import api from "../api";
import CategoryOptions from "./CategoryOptions";
import "../styles/components/TransactionForm.css";

function TransactionForm({ onTransactionAdded, categories }) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("business services");
  const [currency, setCurrency] = useState("BGN");
  const [description, setDescription] = useState("");

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      await api.post("/api/transactions/", {
        amount, category, currency, particulars: description,
      }, { timeout: 12_000 });
      setAmount("");
      setCategory("business services");
      setCurrency("BGN");
      setDescription("");
      setFeedback({ message: "Transaction recorded." });
      onTransactionAdded();
    } catch (error) {
      const data = error.response?.data;
      const details = data && typeof data === "object"
        ? Object.values(data).flat().find((value) => typeof value === "string")
        : null;
      setFeedback({ error: true, message: details || "Could not record the transaction. Check the details and try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="transaction-form dash-panel" aria-labelledby="tx-form-heading">
      <header className="dash-panel-header">
        <span className="dash-icon"><FiPlusCircle aria-hidden="true" /></span>
        <h2 id="tx-form-heading">New transaction</h2>
      </header>
      <form onSubmit={handleSubmit}>
        <div className="tx-form-row">
          <div className="tx-field">
            <label htmlFor="amount">Amount</label>
            <input
              type="number"
              id="amount"
              name="amount"
              step="0.01"
              placeholder="-24.50"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="tx-field tx-currency-field">
            <label htmlFor="currency">Currency</label>
            <select
              id="currency"
              name="currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              required
            >
              <option value="BGN">BGN</option>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
            </select>
          </div>
        </div>

        <div className="tx-field">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          >
            <CategoryOptions categories={categories} />
          </select>
        </div>

        <div className="tx-field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            rows="2"
            placeholder="Merchant, note, or receipt detail…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {feedback && <p className={feedback.error ? "dash-error" : "dash-notice"} role={feedback.error ? "alert" : "status"}>
          {feedback.message}
        </p>}
        <button type="submit" className="invisi-btn" disabled={busy}>
          {busy ? "Saving…" : "Submit"}
        </button>
      </form>
    </section>
  );
}

export default TransactionForm;

TransactionForm.propTypes = {
  categories: PropTypes.array,
  onTransactionAdded: PropTypes.func.isRequired,
};
