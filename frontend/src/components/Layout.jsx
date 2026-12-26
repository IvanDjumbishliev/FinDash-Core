import { Suspense, useEffect, useRef } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import Navigation from "./Navigation";
import LiveArbitrageTape from "./LiveArbitrageTape";
import PageBoundary from "./PageBoundary";
import { DashboardLoading } from "./DashboardFeedback";
import "../styles/components/Footer.css";

export default function Layout() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  const main = useRef(null);

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname;
      main.current?.focus({ preventScroll: true });
    }
  }, [pathname]);

  return (
    <div className="workspace-frame fade-in">
      <a className="skip-to-content" href="#main-content">Skip to content</a>

      <aside className="workspace-rail">
        <Navigation />
      </aside>

      <div className="workspace-stage">
        <LiveArbitrageTape />

        <div id="main-content" tabIndex={-1} ref={main}>
          <PageBoundary key={pathname} message="Could not load this page. Reload to try again.">
            <Suspense fallback={<div className="dashboard-shell"><DashboardLoading label="Loading page" /></div>}>
              <Outlet />
            </Suspense>
          </PageBoundary>
        </div>

        <footer className="footer">
          <div className="footer-bar">
            <span className="footer-telemetry">
              <span className="live-dot" aria-hidden="true" />
              <span>FinDash Core &middot; Personal Ledger &amp; Retail Arbitrage Engine</span>
            </span>
            <nav className="footer-inline-nav" aria-label="Footer quick links">
              <Link to="/">Overview</Link>
              <Link to="/transactions">Transactions</Link>
              <Link to="/promotions">Deals</Link>
              <Link to="/grocery">Grocery basket</Link>
            </nav>
          </div>
        </footer>
      </div>
    </div>
  );
}
