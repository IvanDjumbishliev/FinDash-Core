import { NavLink } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import "../styles/components/Navigation.css";

export default function Navigation() {
  return <nav className="core-navigation" aria-label="Main navigation">
    <NavLink className="core-brand" to="/">FinDash Core</NavLink>
    <div className="core-nav-links">
      <NavLink to="/transactions">Transactions</NavLink>
      <NavLink to="/promotions">Promotions</NavLink>
      <NavLink to="/grocery">Shopping optimizer</NavLink>
      <ThemeToggle />
      <NavLink to="/logout">Sign out</NavLink>
    </div>
  </nav>;
}
