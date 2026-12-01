import { Suspense, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navigation from "./Navigation";
import PageBoundary from "./PageBoundary";
import { DashboardLoading } from "./DashboardFeedback";

export default function Layout() {
  const { pathname } = useLocation();
  const previous = useRef(pathname);
  const content = useRef(null);

  useEffect(() => {
    if (previous.current !== pathname) {
      previous.current = pathname;
      content.current?.focus({ preventScroll: true });
    }
  }, [pathname]);

  return <>
    <a className="skip-to-content" href="#main-content">Skip to content</a>
    <header><Navigation /></header>
    <div id="main-content" tabIndex={-1} ref={content}>
      <PageBoundary key={pathname} message="Could not load this page. Reload to try again.">
        <Suspense fallback={<DashboardLoading label="Loading page" />}><Outlet /></Suspense>
      </PageBoundary>
    </div>
  </>;
}
