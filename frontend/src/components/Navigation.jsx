import ThemeToggle from "./ThemeToggle";
import { currentAccount } from "../api";
import { NavLink, Link } from "react-router-dom";
import "../styles/components/Navigation.css";

const links = [
  ["/", "Overview"],
  ["/transactions", "Transactions"],
  ["/promotions", "Deals"],
  ["/grocery", "Grocery basket"],
];

function Navigation() {
  const isLoggedIn = currentAccount() !== null;

  return (
    <nav className="nav-container" aria-label="Main navigation">
      <Link to="/" className="brand" aria-label="FinDash home">
        <span className="brand-mark">F</span>
        <span>Fin<span>Dash</span></span>
      </Link>
      {isLoggedIn && <div className="nav-sections">
        <ul className="nav-primary-links">
          {links.map(([path, label]) => <li key={path}>
            <NavLink to={path} end={path === "/"}>{label}</NavLink>
          </li>)}
        </ul>
      </div>}
      <div className="nav-actions">
        <ThemeToggle />
        {isLoggedIn ? <Link className="btn-nav btn-outline" to="/logout">Log out</Link> : <>
          <Link className="btn-nav btn-ghost" to="/login">Log in</Link>
          <Link className="btn-nav btn-primary" to="/register">Get started</Link>
        </>}
      </div>
    </nav>
  );
}

export default Navigation;
