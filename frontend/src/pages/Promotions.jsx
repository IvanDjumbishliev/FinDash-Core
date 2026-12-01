import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { displayRange, money } from "../format";
import { retailers } from "../groceryOptimizer";
import { DashboardError, DashboardLoading } from "../components/DashboardFeedback";
import "../styles/pages/Home.css";

export default function Promotions() {
  const [query, setQuery] = useState("");
  const [retailer, setRetailer] = useState("");
  const [currency, setCurrency] = useState("");
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  const key = JSON.stringify([query, retailer, currency, revision]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      api.get("/api/grocery/promotions/", {
        params: { q: query.trim(), retailer: retailer || undefined, currency: currency || undefined },
        signal: controller.signal, timeout: 12_000,
      }).then(({ data }) => {
        if (!controller.signal.aborted) setResult({ key, offers: data });
      }).catch(() => {
        if (!controller.signal.aborted) setResult({ key, failed: true });
      });
    }, 200);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, retailer, currency, key]);

  return <main className="core-page">
    <header className="core-heading">
      <h1>Supermarket promotions</h1>
      <Link className="dash-link" to="/grocery">Optimize a shopping list</Link>
    </header>
    <div className="core-form">
      <label>Search products<input value={query} maxLength={100} onChange={(event) => setQuery(event.target.value)} /></label>
      <label>Retailer<select value={retailer} onChange={(event) => setRetailer(event.target.value)}>
        <option value="">All retailers</option>
        {Object.entries(retailers).map(([id, store]) => <option key={id} value={id}>{store.name}</option>)}
        <option value="billa">Billa</option>
      </select></label>
      <label>Currency<select value={currency} onChange={(event) => setCurrency(event.target.value)}>
        <option value="">All currencies</option><option>EUR</option><option>BGN</option>
      </select></label>
    </div>
    {retailer === "billa" && <p>Billa offers are currently unavailable.</p>}
    {result?.key !== key ? <DashboardLoading label="Loading promotions" />
      : result.failed ? <DashboardError onRetry={() => setRevision((value) => value + 1)}>Could not load promotions.</DashboardError>
        : result.offers.length === 0 ? <p>No current promotions match these filters.</p>
          : <ul className="core-grid core-promotions">{result.offers.map((offer) => <li className="core-card" key={offer.id}>
            <span>{retailers[offer.retailer]?.name ?? offer.retailer}</span>
            <h2>{offer.product_name}</h2>
            <strong>{money(offer.price, offer.currency)}</strong>
            <p>{displayRange(offer.starts_on, offer.expires_on)}</p>
            {offer.requires_membership && <p>Retailer membership required</p>}
            {/^https?:\/\//i.test(offer.source_url) && <a href={offer.source_url} target="_blank" rel="noreferrer">Offer source</a>}
          </li>)}</ul>}
  </main>;
}
