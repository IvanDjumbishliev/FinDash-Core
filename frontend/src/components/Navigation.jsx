import { FiActivity, FiCreditCard, FiLogOut, FiPercent, FiShoppingCart } from "react-icons/fi";
import { Link, NavLink } from "react-router-dom";
import { currentAccount } from "../api";
import ThemeToggle from "./ThemeToggle";
import "../styles/components/Navigation.css";

const links = [
  ["/", "Overview", FiActivity, "01"],
  ["/transactions", "Transactions", FiCreditCard, "02"],
  ["/promotions", "Deals", FiPercent, "03"],
  ["/grocery", "Grocery basket", FiShoppingCart, "04"],
];

function Navigation() {
  const isLoggedIn = currentAccount() !== null;

  return (
    <nav className="nav-container" aria-label="Main navigation">
      <div className="nav-top-row">
        <Link to="/" className="brand" aria-label="FinDash home">
          <span className="brand-mark">FD</span>
          <span className="brand-wordmark">
            <strong>FinDash</strong>
            <small aria-hidden="true">Ledger · Arbitrage</small>
          </span>
        </Link>
        <div className="nav-mobile-controls">
          <ThemeToggle />
          {isLoggedIn && (
            <Link className="btn-nav btn-outline" to="/logout" aria-label="Log out">
              <FiLogOut aria-hidden="true" />
              <span>Log out</span>
            </Link>
          )}
        </div>
      </div>

      {isLoggedIn && (
        <div className="nav-sections">
          <span className="nav-group-label" aria-hidden="true">Workspace</span>
          <ul className="nav-primary-links">
            {links.map(([path, label, Icon, code]) => (
              <li key={path}>
                <NavLink to={path} end={path === "/"}>
                  <Icon aria-hidden="true" className="nav-link-icon" />
                  <span className="nav-link-text">{label}</span>
                  <i className="nav-link-code" aria-hidden="true">{code}</i>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isLoggedIn && (
        <div className="nav-telemetry" aria-hidden="true">
          <div className="nav-telemetry-head">
            <span className="live-dot" />
            <span>PRICE ARBITRAGE</span>
          </div>
          <svg className="nav-wave" viewBox="0 0 180 32" fill="none">
            <path
              className="nav-wave-bg"
              d="M0 22 C 28 22, 34 8, 60 14 C 86 20, 98 26, 124 12 C 146 2, 160 16, 180 9"
            />
            <path
              className="nav-wave-signal"
              d="M0 22 C 28 22, 34 8, 60 14 C 86 20, 98 26, 124 12 C 146 2, 160 16, 180 9"
            />
          </svg>
          <p>Cash flow synced with Kaufland, Lidl &amp; Фантастико catalogs.</p>
        </div>
      )}

      <div className="nav-actions">
        <ThemeToggle />
        {isLoggedIn ? (
          <Link className="btn-nav btn-outline nav-logout-full" to="/logout">
            <FiLogOut aria-hidden="true" />
            <span>Log out</span>
          </Link>
        ) : (
          <>
            <Link className="btn-nav btn-ghost" to="/login">Log in</Link>
            <Link className="btn-nav btn-primary" to="/register">Get started</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navigation;
