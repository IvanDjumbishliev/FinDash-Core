import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../constants";
import ThemeToggle from "./ThemeToggle";
import "../styles/components/Form.css";

const ARBITRAGE_SCENARIOS = [
  {
    code: "BASKET 01",
    name: "Weekly staples · 9 items",
    ledgerSource: "CSV Statement · Groceries category",
    stores: [
      { name: "Kaufland single basket", total: "€34.80", ratio: 100 },
      { name: "Lidl single basket", total: "€31.90", ratio: 91 },
      { name: "Фантастико single basket", total: "€33.40", ratio: 96 },
    ],
    optimal: "€27.90",
    optimalRatio: 78,
    saved: "−€6.90 (19.8%)",
    split: "2 stores · Exact whole-pack match",
  },
  {
    code: "BASKET 02",
    name: "Dairy, coffee & grain · 6 items",
    ledgerSource: "PDF Import · Recurring merchant rule",
    stores: [
      { name: "Kaufland single basket", total: "€25.90", ratio: 100 },
      { name: "Lidl single basket", total: "€24.20", ratio: 93 },
      { name: "Фантастико single basket", total: "€25.10", ratio: 97 },
    ],
    optimal: "€21.45",
    optimalRatio: 81,
    saved: "−€4.45 (17.2%)",
    split: "Lidl + Kaufland · Verified promos",
  },
  {
    code: "BASKET 03",
    name: "Household pantry restock · 12 items",
    ledgerSource: "Monthly outflow · €412.00 tracked",
    stores: [
      { name: "Kaufland single basket", total: "€42.50", ratio: 98 },
      { name: "Lidl single basket", total: "€43.10", ratio: 100 },
      { name: "Фантастико single basket", total: "€41.80", ratio: 96 },
    ],
    optimal: "€34.00",
    optimalRatio: 77,
    saved: "−€9.10 (21.1%)",
    split: "Multi-store · Overhead included",
  },
];

function Form({ route, method }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const navigate = useNavigate();

  const name = method === "login" ? "Login" : "Register";
  const scenario = ARBITRAGE_SCENARIOS[scenarioIndex];

  useEffect(() => {
    const timer = setInterval(() => {
      setScenarioIndex((current) => (current + 1) % ARBITRAGE_SCENARIOS.length);
    }, 3400);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      setErrorMessage("Please fill in all fields.");
      return;
    }

    setErrorMessage("");
    try {
      const res = await api.post(route, { username, password });
      localStorage.setItem(ACCESS_TOKEN, res.data.access);
      localStorage.setItem(REFRESH_TOKEN, res.data.refresh);
      navigate("/");
    } catch (error) {
      if (method === "login") {
        setErrorMessage("Invalid username or password.");
        return;
      }

      const details = error.response?.data;
      if (details && typeof details === "object" && !Array.isArray(details)) {
        const messages = Object.entries(details).flatMap(([field, value]) => {
          const errors = Array.isArray(value) ? value : [value];
          return errors.map((message) => `${field}: ${String(message)}`);
        });
        if (messages.length) {
          setErrorMessage(messages.join(" "));
          return;
        }
      }
      setErrorMessage("Unable to register. Please try again.");
    }
  };

  return (
    <div className="auth-split-screen fade-in">
      <div className="auth-theme-toggle"><ThemeToggle /></div>

      <aside className="auth-terminal-pane" aria-label="FinDash live engine preview">
        <div className="auth-terminal-top">
          <span className="auth-terminal-brand">
            <span className="auth-terminal-monogram">FD</span>
            <span>FinDash</span>
          </span>
          <span className="auth-terminal-status">
            <span className="live-dot" aria-hidden="true" />
            <span>ARBITRAGE ENGINE</span>
          </span>
        </div>

        <div className="auth-kinetic-stage" aria-hidden="true">
          <div className="kinetic-node kinetic-node-source">
            <span className="kinetic-tag">01 · LEDGER INPUT</span>
            <strong>{scenario.ledgerSource}</strong>
          </div>

          <div className="kinetic-conduit">
            <svg viewBox="0 0 240 44" fill="none">
              <path d="M120 0 L120 44" className="conduit-wire" />
              <path d="M120 0 L120 44" className="conduit-packet" />
            </svg>
            <span className="conduit-pill">WHOLE-PACK SOLVER</span>
          </div>

          <div className="kinetic-solver-card">
            <div className="kinetic-solver-head">
              <div>
                <span className="kinetic-tag">{scenario.code}</span>
                <p className="kinetic-title">{scenario.name}</p>
              </div>
              <span className="kinetic-saved-badge">{scenario.saved}</span>
            </div>

            <div className="kinetic-bars">
              {scenario.stores.map((store) => (
                <div key={store.name} className="kinetic-bar-row">
                  <div className="kinetic-bar-meta">
                    <span>{store.name}</span>
                    <span>{store.total}</span>
                  </div>
                  <div className="kinetic-bar-track">
                    <i style={{ width: `${store.ratio}%` }} />
                  </div>
                </div>
              ))}

              <div className="kinetic-bar-row kinetic-bar-optimal">
                <div className="kinetic-bar-meta">
                  <span>FinDash optimal basket · {scenario.split}</span>
                  <strong>{scenario.optimal}</strong>
                </div>
                <div className="kinetic-bar-track">
                  <i style={{ width: `${scenario.optimalRatio}%` }} />
                </div>
              </div>
            </div>

            <div className="kinetic-dots">
              {ARBITRAGE_SCENARIOS.map((item, idx) => (
                <span
                  key={item.code}
                  data-active={idx === scenarioIndex || undefined}
                  onClick={() => setScenarioIndex(idx)}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="auth-terminal-foot">
          <p className="auth-thesis">
            Where your money went meets how it goes further.
          </p>
          <p className="auth-thesis-sub">
            Connect bank statements and category analytics directly to live Kaufland, Lidl, and Фантастико price arbitrage.
          </p>
        </div>
      </aside>

      <main className="auth-form-pane">
        <form onSubmit={handleSubmit} className="auth-clean-form">
          <div className="auth-mobile-brand">
            <span className="brand-mark">FD</span>
            <strong>FinDash</strong>
          </div>

          <div className="auth-form-heading">
            <span className="eyebrow">{method === "login" ? "Workspace access" : "New workspace"}</span>
            <h1>{name}</h1>
            <p>
              {method === "login"
                ? "Enter your credentials to access your ledger and basket optimizer."
                : "Create an account to track cash flow and optimize retail baskets."}
            </p>
          </div>

          {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}

          <div className="form-group">
            <label className="auth-field-label" htmlFor="auth-username">Username</label>
            <input
              id="auth-username"
              className="form-control"
              type="text"
              name="username"
              aria-label="Username"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
            />
          </div>

          <div className="form-group">
            <label className="auth-field-label" htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              className="form-control"
              type="password"
              name="password"
              aria-label="Password"
              autoComplete={method === "login" ? "current-password" : "new-password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button className="btn auth-submit" type="submit">
            {name}
          </button>

          <p className="auth-switch-copy">
            {method === "login"
              ? "Don't have an account? "
              : "You have an account? "}
            <Link to={method === "login" ? "/register" : "/login"}>
              {method === "login" ? "Register" : "Log in"}
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}

Form.propTypes = {
  route: PropTypes.string.isRequired,
  method: PropTypes.oneOf(["login", "register"]).isRequired,
};

export default Form;
