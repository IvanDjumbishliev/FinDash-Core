import { useEffect, useState } from "react";
import { FiArrowUpRight, FiShoppingCart } from "react-icons/fi";
import { Link } from "react-router-dom";
import api from "../api";
import Deals from "../components/Deals";
import DealSearcher from "../components/DealSearcher";
import LoyaltyWallet from "../components/LoyaltyWallet";
import kauflandLogo from "../assets/kaufland-logo.svg";
import lidlLogo from "../assets/lidl-logo.svg";
import fantasticoLogo from "../assets/fantastico-logo.png";
import "../styles/pages/Promotion.css";

const stores = [
  { id: "kaufland", name: "Kaufland", image: kauflandLogo, offerUrl: "https://www.kaufland.bg/aktualni-predlozheniya/oferti.html" },
  { id: "lidl", name: "Lidl", image: lidlLogo, offerUrl: "https://www.lidl.bg/" },
  { id: "fantastico", name: "Фантастико", image: fantasticoLogo, offerUrl: "https://www.fantastico.bg/special-offers" },
];

export default function Promotions() {
  const [results, setResults] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    for (const { id } of stores) {
      api.get(`/api/deals/${id}/`, { signal: controller.signal })
        .then(({ data }) => Array.isArray(data) ? { items: data } : { error: true })
        .catch(() => ({ error: true }))
        .then((result) => {
          if (!controller.signal.aborted) {
            setResults((previous) => ({ ...previous, [id]: result }));
          }
        });
    }
    return () => controller.abort();
  }, []);

  const totalLoaded = stores.reduce((sum, { id }) => sum + (results[id]?.items?.length || 0), 0);

  return (
    <main className="dashboard-shell promotions-page fade-in">
      <header className="page-hero promotions-hero">
        <div>
          <span className="eyebrow">03 / Live Retail Market Feed</span>
          <h1>Supermarket promotions</h1>
          <p>
            Compare supermarket offers and bring up your loyalty cards at checkout.
          </p>
        </div>
        <div className="promotions-hero-actions">
          {totalLoaded > 0 && (
            <span className="promotions-live-pill tabular-nums stagger-item">
              <span className="live-dot" aria-hidden="true" />
              {totalLoaded} offers indexed
            </span>
          )}
          <Link to="/grocery" className="dash-button dash-primary">
            <FiShoppingCart aria-hidden="true" /> Run basket solver <FiArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </header>

      <LoyaltyWallet />
      <div className="promotions-container">
        <Deals stores={stores} results={results} />
        <DealSearcher stores={stores} results={results} />
      </div>
    </main>
  );
}
