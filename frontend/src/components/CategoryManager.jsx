import { useState } from "react";
import PropTypes from "prop-types";
import { FiTag } from "react-icons/fi";
import { DashboardCard } from "./DashboardWidgets";
import api from "../api";

export default function CategoryManager({ categories, onChange }) {
  const [selected, setSelected] = useState(null);
  const [name, setName] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);

  function select(category) {
    setSelected(category?.id ?? null);
    setName(category?.name ?? "");
  }

  async function mutate(remove = false) {
    setFeedback(null);
    setBusy(true);
    try {
      if (remove) await api.delete(`/api/categories/${selected}/`);
      else if (selected) await api.patch(`/api/categories/${selected}/`, { name });
      else await api.post("/api/categories/", { name });
      select(null);
      onChange();
      setFeedback({ message: remove ? "Category deleted." : "Category saved." });
    } catch (error) {
      setFeedback({ failed: true, message: error.response?.data?.name?.[0] ?? "Could not update categories." });
    } finally {
      setBusy(false);
    }
  }

  return <DashboardCard title="Expense categories" icon={FiTag} tone="teal">
    {categories.length > 0 && (
      <ul className="category-chips">
        {categories.map((category) => <li key={category.id}>
          <button
            className="category-chip"
            data-selected={selected === category.id || undefined}
            type="button"
            disabled={busy}
            onClick={() => select(category)}
            aria-label={`Edit ${category.name}`}
          >
            <FiTag aria-hidden="true" />
            {category.name}
          </button>
        </li>)}
      </ul>
    )}
    <form className="category-form" onSubmit={(event) => { event.preventDefault(); mutate(); }}>
      <label>
        Category name
        <input
          required
          maxLength={50}
          placeholder="e.g. Subscriptions, Pets…"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={busy}
        />
      </label>
      <div className="category-form-buttons">
        <button className="dash-button dash-primary" type="submit" disabled={busy || !name.trim()}>
          {selected ? "Save category" : "Add category"}
        </button>
        {selected && <>
          <button className="dash-button" type="button" disabled={busy} onClick={() => select(null)}>Cancel edit</button>
          <button className="delete-btn" type="button" disabled={busy} onClick={() => {
            if (window.confirm("Delete this category? Its transactions will move to General and its merchant rules will be removed.")) mutate(true);
          }}>Delete category</button>
        </>}
      </div>
    </form>
    {feedback && (
      <p className="category-feedback" data-failed={feedback.failed || undefined} role={feedback.failed ? "alert" : "status"}>
        {feedback.message}
      </p>
    )}
  </DashboardCard>;
}

CategoryManager.propTypes = { categories: PropTypes.array.isRequired, onChange: PropTypes.func.isRequired };
