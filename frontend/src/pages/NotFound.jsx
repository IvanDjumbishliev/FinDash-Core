import { FiArrowLeft } from "react-icons/fi";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="main-container fade-in text-center">
      <div className="card" style={{ maxWidth: "420px", padding: "36px 32px" }}>
        <span className="eyebrow" style={{ marginBottom: "10px" }}>HTTP 404</span>
        <h1 className="mb-2" style={{ fontSize: "1.85rem", fontWeight: 750, letterSpacing: "-0.04em" }}>
          404 Not Found
        </h1>
        <p style={{ color: "var(--muted)", fontSize: "0.9rem", marginBottom: "24px" }}>
          The requested route does not exist in FinDash Core.
        </p>
        <Link
          to="/"
          className="btn"
          style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", width: "100%" }}
        >
          <FiArrowLeft aria-hidden="true" /> Return to workspace
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
