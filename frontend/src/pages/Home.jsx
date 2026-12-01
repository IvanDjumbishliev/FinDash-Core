import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { currentAccount } from "../api";
import { DashboardError, DashboardLoading } from "../components/DashboardFeedback";
import { money } from "../format";
import { latestRecommendation } from "../groceryDraft";
import "../styles/pages/Home.css";

const sections = [
  { title: "Imported transactions", path: "/api/transactions/", params: { imported: "true", limit: 5 }, link: "/transactions", action: "Manage transactions" },
  { title: "Spending by category", path: "/api/transaction-stats/", link: "/transactions", action: "Manage categories" },
  { title: "Active promotions", path: "/api/grocery/promotions/", link: "/promotions", action: "Browse promotions" },
];

export default function Home() {
  const [data, setData] = useState({});
  const [revision, setRevision] = useState(0);
  const recommendation = latestRecommendation(currentAccount());

  useEffect(() => {
    const controller = new AbortController();
    for (const { path, params } of sections) {
      api.get(path, { params, signal: controller.signal, timeout: 12_000 })
        .then(({ data }) => {
          if (!controller.signal.aborted) setData((state) => ({ ...state, [path]: data.results ?? data }));
        })
        .catch(() => {
          if (!controller.signal.aborted) setData((state) => ({ ...state, [path]: false }));
        });
    }
    return () => controller.abort();
  }, [revision]);

  return <main className="core-page">
    <header className="core-heading"><h1>Dashboard</h1></header>
    <div className="core-grid">
      {sections.map(({ title, path, link, action }) => {
        const rows = data[path];
        return <section key={path} className="core-card">
          <h2>{title}</h2>
          {rows === undefined ? <DashboardLoading label={`Loading ${title.toLowerCase()}`} />
            : rows === false ? <DashboardError onRetry={() => setRevision((value) => value + 1)}>Could not load {title.toLowerCase()}.</DashboardError>
              : rows.length === 0 ? <p>No {title.toLowerCase()} yet.</p>
                : <ul className="core-list">{rows.slice(0, path === "/api/transaction-stats/" ? rows.length : 5).map((row) => <li key={row.id ?? `${row.currency}:${row.category}`}>
                  <span>{row.merchant || row.particulars || row.product_name || row.category_label}</span>
                  <strong>{money(row.amount ?? row.price, row.currency)}</strong>
                </li>)}</ul>}
          <Link className="dash-link" to={link}>{action}</Link>
        </section>;
      })}
      <section className="core-card">
        <h2>Shopping recommendations</h2>
        {recommendation ? <>
          {recommendation.total != null && <p>Last estimated total <strong>{money(recommendation.total, recommendation.currency)}</strong></p>}
          <p>{recommendation.explanation}</p>
          <p>Compared on {new Date(recommendation.asOf).toLocaleDateString()}.</p>
        </> : <p>Compare a shopping list to see your latest recommendation here.</p>}
        <Link className="dash-link" to="/grocery">Optimize a shopping list</Link>
      </section>
    </div>
  </main>;
}
