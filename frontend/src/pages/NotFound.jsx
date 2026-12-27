import { FiArrowLeft } from "react-icons/fi";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="main-container fade-in text-center">
      <div className="card not-found-card">
        <span className="eyebrow">HTTP 404</span>
        <h1 className="not-found-title">404 Not Found</h1>
        <p className="not-found-copy">
          The requested route does not exist in FinDash Core.
        </p>
        <Link to="/" className="btn not-found-cta">
          <FiArrowLeft aria-hidden="true" /> Return to workspace
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
