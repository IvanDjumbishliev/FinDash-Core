import { Suspense, useEffect, useRef } from "react";
import { Link, useLocation } from 'react-router-dom';
import { Outlet } from "react-router-dom";
import Navigation from "./Navigation";
import PageBoundary from "./PageBoundary";
import { DashboardLoading } from "./DashboardFeedback";
import { FaInstagram, FaDiscord, FaFacebook } from 'react-icons/fa';
import '../styles/components/Footer.css';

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
        <div className="fade-in">
            <a className="skip-to-content" href="#main-content">Skip to content</a>
            <header className="header">
                <Navigation />
            </header>
            <div id="main-content" tabIndex={-1} ref={main}>
                <PageBoundary key={pathname} message="Could not load this page. Reload to try again.">
                    <Suspense fallback={<div className="dashboard-shell"><DashboardLoading label="Loading page" /></div>}>
                        <Outlet />
                    </Suspense>
                </PageBoundary>
            </div>
            <footer className="footer">
                <div className="footer-content">
                    <div className="footer-section">
                        <h4>FinDash</h4>
                        <p>Your money, clearly understood. Track spending, discover insights, and stay ahead.</p>
                    </div>
                    <div className="footer-section">
                        <h4>Quick Links</h4>
                        <div className="footer-links">
                            <Link to="/" className="footer-btn">Home</Link>
                            <Link to="/transactions" className="footer-btn">Transactions</Link>
                            <Link to="/promotions" className="footer-btn">Promotions</Link>
                            <Link to="/grocery" className="footer-btn">Grocery basket</Link>
                        </div>
                    </div>
                    <div className="footer-section">
                        <h4>Contact</h4>
                        <div className="social-links">
                            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                                <FaInstagram className="social-icon" />
                            </a>
                            <a href="https://discord.gg" target="_blank" rel="noopener noreferrer">
                                <FaDiscord className="social-icon" />
                            </a>
                            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                                <FaFacebook className="social-icon" />
                            </a>
                        </div>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>&copy; {new Date().getFullYear()} FinDash. Built for smarter decisions.</p>
                </div>
            </footer>
        </div>
    );
}