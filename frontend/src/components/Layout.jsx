import { Suspense, useEffect, useRef } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import Navigation from "./Navigation";
import LiveArbitrageTape from "./LiveArbitrageTape";
import PageBoundary from "./PageBoundary";
import { DashboardLoading } from "./DashboardFeedback";
import "../styles/components/Footer.css";

const SHORTCUT_ROUTES = {
  Digit1: "/",
  Digit2: "/transactions",
  Digit3: "/promotions",
  Digit4: "/grocery",
  "1": "/",
  "2": "/transactions",
  "3": "/promotions",
  "4": "/grocery",
};

export default function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const previousPath = useRef(pathname);
  const main = useRef(null);

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname;
      window.scrollTo({ top: 0, behavior: "auto" });
      main.current?.focus({ preventScroll: true });
    }
  }, [pathname]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.defaultPrevented || event.repeat) return;
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const route = SHORTCUT_ROUTES[event.code] || SHORTCUT_ROUTES[event.key];
      if (!route) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }
      if (document.querySelector("dialog[open]")) return;
      event.preventDefault();
      navigate(route);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  return (
    <div className="workspace-frame">
      <a className="skip-to-content" href="#main-content">Skip to content</a>

      <aside className="workspace-rail">
        <Navigation />
      </aside>

      <div className="workspace-stage">
        <LiveArbitrageTape />

        <div id="main-content" tabIndex={-1} ref={main}>
          <PageBoundary key={pathname} message="Could not load this page. Reload to try again.">
            <Suspense fallback={<div className="dashboard-shell"><DashboardLoading label="Loading page" /></div>}>
              <div key={pathname} className="route-stage">
                <Outlet />
              </div>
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
