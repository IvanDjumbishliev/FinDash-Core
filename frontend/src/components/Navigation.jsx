import { FiActivity, FiCreditCard, FiLogOut, FiPercent, FiShield, FiShoppingCart } from "react-icons/fi";
import { Link, NavLink } from "react-router-dom";
import { currentAccount } from "../api";
import ThemeToggle from "./ThemeToggle";
import "../styles/components/Navigation.css";

const links = [
  ["/", "Overview", FiActivity, "⌥1"],
  ["/transactions", "Transactions", FiCreditCard, "⌥2"],
  ["/promotions", "Deals", FiPercent, "⌥3"],
  ["/grocery", "Grocery basket", FiShoppingCart, "⌥4"],
];

function Navigation() {
  const account = currentAccount();
  const isLoggedIn = account !== null;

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
          <div className="nav-group-row" aria-hidden="true">
            <span className="nav-group-label">Command Workspace</span>
            <span className="nav-group-pill">LIVE</span>
          </div>
          <ul className="nav-primary-links">
            {links.map(([path, label, Icon, shortcut]) => (
              <li key={path}>
                <NavLink to={path} end={path === "/"}>
                  <span className="nav-icon-box" aria-hidden="true">
                    <Icon className="nav-link-icon" />
                  </span>
                  <span className="nav-link-text">{label}</span>
                  <kbd className="nav-link-code" aria-hidden="true">{shortcut}</kbd>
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
            <span>ARBITRAGE ENGINE</span>
            <span className="nav-telemetry-rate">3 FEEDS</span>
          </div>
          <svg className="nav-wave" viewBox="0 0 180 38" fill="none">
            <defs>
              <linearGradient id="navWaveFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--signal-bright)" stopOpacity="0.24" />
                <stop offset="100%" stopColor="var(--signal-bright)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 26 C 28 26, 34 10, 60 16 C 86 22, 98 29, 124 14 C 146 3, 160 18, 180 10 L 180 38 L 0 38 Z"
              fill="url(#navWaveFill)"
            />
            <path
              className="nav-wave-bg"
              d="M0 26 C 28 26, 34 10, 60 16 C 86 22, 98 29, 124 14 C 146 3, 160 18, 180 10"
            />
            <path
              className="nav-wave-signal"
              d="M0 26 C 28 26, 34 10, 60 16 C 86 22, 98 29, 124 14 C 146 3, 160 18, 180 10"
            />
          </svg>
          <p>Whole-pack solver synced across Kaufland, Lidl &amp; Фантастико.</p>
          <div className="nav-session-badge">
            <FiShield />
            <span>Rotating JWT Session</span>
          </div>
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
