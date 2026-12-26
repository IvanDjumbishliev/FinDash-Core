import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api, { currentAccount } from "../api";
import { money } from "../format";
import { latestRecommendation } from "../groceryDraft";
import "../styles/components/LiveArbitrageTape.css";

const RETAILERS = { lidl: "LIDL", kaufland: "KAUFLAND", fantastico: "ФАНТАСТИКО" };

const FALLBACK_SIGNALS = [
  { tag: "ENGINE", label: "Ledger-to-Basket Arbitrage", value: "ONLINE", to: "/grocery" },
  { tag: "FEEDS", label: "Kaufland · Lidl · Фантастико", value: "3 CHAINS", to: "/promotions" },
  { tag: "OPTIMIZER", label: "Whole-package unit solver", value: "EUR / BGN", to: "/grocery" },
  { tag: "LEDGER", label: "CSV & PDF statement deduplication", value: "ACTIVE", to: "/transactions" },
];

export default function LiveArbitrageTape() {
  const { pathname } = useLocation();
  const account = currentAccount();
  const [feed, setFeed] = useState(null);

  useEffect(() => {
    if (!account) return;
    const controller = new AbortController();
    api.get("/api/dashboard/", {
      params: { sections: "monthly,deals" },
      signal: controller.signal,
      timeout: 10_000,
    }).then(({ data }) => {
      if (!controller.signal.aborted) setFeed(data);
    }).catch(() => {});
    return () => controller.abort();
  }, [account, pathname]);

  const recommendation = latestRecommendation(account);
  const items = [];

  if (feed?.activity?.length) {
    for (const row of feed.activity) {
      const net = Number(row.net);
      items.push({
        tag: `${row.currency} FLOW`,
        label: "Month net position",
        value: money(row.net, row.currency),
        positive: Number.isFinite(net) && net >= 0,
        to: "/transactions",
      });
    }
  }

  if (recommendation?.total != null) {
    items.push({
      tag: "BASKET",
      label: "Optimized split",
      value: money(recommendation.total, recommendation.currency),
      positive: true,
      to: "/grocery",
    });
  }

  if (feed?.deals?.length) {
    for (const deal of feed.deals.slice(0, 6)) {
      items.push({
        tag: RETAILERS[deal.retailer] || String(deal.retailer).toUpperCase(),
        label: deal.product_name,
        value: deal.display_price || money(deal.price, deal.currency),
        positive: true,
        to: "/promotions",
      });
    }
  }

  const stream = items.length >= 3 ? items : [...items, ...FALLBACK_SIGNALS];
  const loop = [...stream, ...stream];

  return (
    <div className="arbitrage-tape" aria-label="Live retail arbitrage and cash-flow stream">
      <div className="arbitrage-tape-badge">
        <span className="live-dot" aria-hidden="true" />
        <span>PULSE</span>
      </div>
      <div className="arbitrage-tape-viewport">
        <div className="arbitrage-tape-track">
          {loop.map((entry, index) => (
            <Link
              key={`${entry.tag}-${entry.label}-${index}`}
              to={entry.to}
              tabIndex={index >= stream.length ? -1 : 0}
              aria-hidden={index >= stream.length || undefined}
              className="arbitrage-tape-item"
            >
              <span className="tape-tag">{entry.tag}</span>
              <span className="tape-label">{entry.label}</span>
              <strong className={`tape-value${entry.positive ? " tape-positive" : ""}`}>{entry.value}</strong>
              <span className="tape-sep" aria-hidden="true">/</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
