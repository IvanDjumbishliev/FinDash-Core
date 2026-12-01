import ThemeToggle from "./ThemeToggle";
import { useState } from "react";
import PropTypes from "prop-types";
import api from "../api";
import { useNavigate, Link } from "react-router-dom";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../constants";
import "../styles/components/Form.css";

function Form({ route, method }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  const name = method === "login" ? "Login" : "Register";

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation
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
    <div className="fade-in main-container">
      <div className="auth-theme-toggle"><ThemeToggle /></div>
      <form onSubmit={handleSubmit} className="card p-2">
        <h1 className="text-center mb-2">{name}</h1>
        {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}
        <div className="form-group">
          <input
            className="form-control"
            type="text"
            name="username"
            aria-label="Username"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
          />
        </div>
        <div className="form-group">
          <input
            className="form-control"
            type="password"
            name="password"
            aria-label="Password"
            autoComplete={method === "login" ? "current-password" : "new-password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
          />
        </div>
        <button className="btn btn-primary" type="submit">
          {name}
        </button>
      </form>
      <p className="text-center mt-2">
        {method === "login"
          ? "Don't have an account? "
          : "You have an account? "}
        <Link to={method === "login" ? "/register" : "/login"}>
          {method === "login" ? "Register" : "Log in"}
        </Link>
      </p>
    </div>
  );
}

Form.propTypes = {
  route: PropTypes.string.isRequired,
  method: PropTypes.oneOf(["login", "register"]).isRequired,
};

export default Form;
