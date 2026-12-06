import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import { ThemeSettingsPanel, ThemeToggle, useTheme } from "./ThemeSettings";

export default function TempDashboard() {
  const { theme, corners } = useTheme();
  const [health, setHealth] = useState("checking...");
  const [enquiriesCount, setEnquiriesCount] = useState(null);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then(() => setHealth("ok"))
      .catch(() => setHealth("unavailable"));

    fetch("/api/enquiries")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data) => {
        const list = Array.isArray(data.enquiries) ? data.enquiries : [];
        setEnquiriesCount(list.length);
      })
      .catch(() => setEnquiriesCount("unavailable"));
  }, []);

  return (
    <main className={`page dashboard theme-${theme} corners-${corners}`}>
      <header>
        <div>
          <h1>Temporary Dashboard</h1>
          <p className="header-subtitle">
            Workflow check · RiverRush Adventures
          </p>
        </div>
        <div className="header-actions">
          <Link to="/chat" className="header-link">
            Back to Chat
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <ThemeSettingsPanel />

      <section className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">API Health</div>
          <strong className="stat-value">{health}</strong>
        </div>

        <div className="stat-card">
          <div className="stat-label">Enquiries Loaded</div>
          <strong className="stat-value">
            {enquiriesCount === null ? "loading..." : enquiriesCount}
          </strong>
        </div>
      </section>

      <nav className="dashboard-nav">
        <Link to="/chat" className="nav-pill">Open Chat</Link>
        <Link to="/dashboard" className="nav-pill">Open Operator Dashboard</Link>
      </nav>
    </main>
  );
}
