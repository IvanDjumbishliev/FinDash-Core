import { useEffect, useRef, useState } from "react";
import { FiArrowUpRight, FiShoppingCart, FiSliders } from "react-icons/fi";
import { Link } from "react-router-dom";
import api, { currentAccount } from "../api";
import PDF_enter from "../components/PDFEnter";
import { DashboardError, DashboardLoading } from "../components/DashboardFeedback";
import { AnimatedMoney, DashboardCard, DashboardDataCard } from "../components/DashboardWidgets";
import { dashboardSections, defaultWidgets, readWidgets, saveWidgets, widgets } from "../dashboard";
import { latestRecommendation } from "../groceryDraft";
import { displayDate, money } from "../format";
import "../styles/pages/Home.css";

export default function Home() {
  const account = currentAccount();
  const recommendation = latestRecommendation(account);
  const [categories, setCategories] = useState([]);
  const [visible, setVisible] = useState(() => readWidgets(localStorage, account));
  const [revision, setRevision] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const [notice, setNotice] = useState("");
  const preferences = useRef(null);
  const sections = dashboardSections(visible);
  const key = `${sections}:${revision}:${attempt}`;

  useEffect(() => {
    if (!sections) return;
    const controller = new AbortController();
    api.get("/api/dashboard/", { params: { sections }, signal: controller.signal, timeout: 12_000 }).then(({ data }) => {
      if (!controller.signal.aborted) setResult({ key, data });
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ key, failed: true });
    });
    return () => controller.abort();
  }, [sections, key]);

  useEffect(() => {
    const controller = new AbortController();
    api.get("/api/categories/", { signal: controller.signal, timeout: 12_000 })
      .then(({ data }) => { if (!controller.signal.aborted) setCategories(data); })
      .catch(() => {});
    return () => controller.abort();
  }, [account]);

  function apply(next) {
    setVisible(next);
    try {
      saveWidgets(localStorage, account, next);
      setNotice("Dashboard preferences saved.");
    } catch {
      setNotice("Dashboard updated. This browser could not save your preferences.");
    }
    preferences.current.close();
  }

  const current = result?.key === key ? result : null;
  const primaryFlow = current?.data?.activity?.[0];
  const dealsCount = current?.data?.deals?.length ?? 0;

  return <main className="dashboard-shell dash-home">
    <header className="page-hero dash-hero">
      <div className="dash-hero-copy">
        <span className="eyebrow">
          <span className="live-dot" aria-hidden="true" />
          01 / Capital &amp; Retail Arbitrage
        </span>
        <h1>{current?.data?.username ? `Welcome back, ${current.data.username}` : "Your financial dashboard"}</h1>
        <p>Audit recorded cash flow and convert everyday household spending into optimized retail baskets.</p>
      </div>
      <div className="dash-actions">
        <button className="dash-button" onClick={() => { setNotice(""); preferences.current.showModal(); }}>
          <FiSliders aria-hidden="true" /> Customize dashboard
        </button>
        <PDF_enter categories={categories} onImported={() => {
          setNotice("Statement imported. Your dashboard is updating.");
          setRevision((value) => value + 1);
        }} />
      </div>
    </header>

    {/* Kinetic Product Thesis Pipeline: Ledger -> Market Radar -> Basket Solver */}
    <section className="conduit-strip stagger-item" style={{ "--stagger": 1 }} aria-label="FinDash cash flow to retail arbitrage pipeline">
      <Link to="/transactions" className="conduit-step">
        <div className="conduit-step-top">
          <span className="conduit-index">01 · LEDGER</span>
          <FiArrowUpRight className="conduit-arrow" aria-hidden="true" />
        </div>
        <strong className="tabular-nums">
          {primaryFlow ? `${money(primaryFlow.expenses, primaryFlow.currency)} outflow` : "Record or import"}
        </strong>
        <small>Bank statements &amp; category rules</small>
      </Link>

      <div className="conduit-bridge" aria-hidden="true">
        <svg viewBox="0 0 80 20" fill="none">
          <path d="M0 10 H80" className="bridge-track" />
          <path d="M0 10 H80" className="bridge-pulse" />
        </svg>
      </div>

      <Link to="/promotions" className="conduit-step">
        <div className="conduit-step-top">
          <span className="conduit-index">02 · LIVE RADAR</span>
          <FiArrowUpRight className="conduit-arrow" aria-hidden="true" />
        </div>
        <strong className="tabular-nums">
          {dealsCount > 0 ? `${dealsCount} highlighted promos` : "3 chains indexed"}
        </strong>
        <small>Kaufland · Lidl · Фантастико</small>
      </Link>

      <div className="conduit-bridge" aria-hidden="true">
        <svg viewBox="0 0 80 20" fill="none">
          <path d="M0 10 H80" className="bridge-track" />
          <path d="M0 10 H80" className="bridge-pulse bridge-pulse-delayed" />
        </svg>
      </div>

      <Link to="/grocery" className="conduit-step conduit-step-accent">
        <div className="conduit-step-top">
          <span className="conduit-index">
            <span className="live-dot" aria-hidden="true" /> 03 · ARBITRAGE SOLVER
          </span>
          <FiArrowUpRight className="conduit-arrow" aria-hidden="true" />
        </div>
        <strong className="tabular-nums">
          {recommendation?.total != null
            ? `${money(recommendation.total, recommendation.currency)} optimal split`
            : "Run basket solver"}
        </strong>
        <small>Whole-pack multi-store optimization</small>
      </Link>
    </section>

    <dialog ref={preferences} className="dash-dialog" aria-labelledby="widget-preferences"
      onClose={(event) => event.currentTarget.querySelector("form").reset()}>
      <form onSubmit={(event) => {
        event.preventDefault();
        apply(new FormData(event.currentTarget).getAll("widget"));
      }}>
        <span className="eyebrow">Workspace layout</span>
        <h2 id="widget-preferences">Customize dashboard</h2>
        <p className="dash-note">Choose which modules appear on this browser for your account.</p>
        <fieldset key={visible.join(",")} className="dash-checkboxes">
          <legend className="dash-sr-only">Dashboard widgets</legend>
          {widgets.map(({ id, label }) => <label key={id} className="dash-widget-option">
            <input type="checkbox" name="widget" value={id} defaultChecked={visible.includes(id)} />
            <span>{label}</span>
          </label>)}
        </fieldset>
        <div className="dash-actions dash-dialog-actions">
          <button className="dash-button" type="button" onClick={() => apply(defaultWidgets)}>Reset defaults</button>
          <button className="dash-button" type="button" onClick={() => {
            preferences.current.querySelector("form").reset();
            preferences.current.close();
          }}>Cancel</button>
          <button className="dash-button dash-primary" type="submit">Save layout</button>
        </div>
      </form>
    </dialog>

    <p className="dash-notice" role="status">{notice}</p>
    {!visible.length && (
      <div className="dash-panel">
        <p className="dash-empty">Your dashboard is empty. Choose widgets to make it yours.</p>
      </div>
    )}

    <div className="dash-grid">
      {sections && !current && <div className="dash-panel dash-wide"><DashboardLoading /></div>}
      {sections && current?.failed && <div className="dash-panel dash-wide">
        <DashboardError onRetry={() => setAttempt((value) => value + 1)}>Could not load the dashboard summaries.</DashboardError>
      </div>}
      {widgets.filter(({ id }) => visible.includes(id)).map(({ id }, index) => {
        const stagger = index + 2;
        if (id === "recommendation") return <DashboardCard key={id} title="Shopping recommendations"
          icon={FiShoppingCart} route="/grocery" link="Optimize a shopping list" stagger={stagger}>
          {recommendation ? <div className="dash-rec-card">
            {recommendation.total != null && (
              <div className="dash-rec-total">
                <span>Last estimated total</span>
                <strong className="tabular-nums">
                  <AnimatedMoney value={recommendation.total} currency={recommendation.currency} />
                </strong>
              </div>
            )}
            <p className="dash-rec-copy">{recommendation.explanation}</p>
            <p className="dash-note">Compared on {displayDate(recommendation.asOf.slice(0, 10))}.</p>
          </div> : <p className="dash-empty">Compare a shopping list to see your latest recommendation here.</p>}
        </DashboardCard>;
        return current?.data && <DashboardDataCard key={id} type={id} data={current.data} stagger={stagger} />;
      })}
    </div>
  </main>;
}
