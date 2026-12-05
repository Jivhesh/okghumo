import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";

const THEMES = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

const STORAGE_KEY = "okghumo-theme";

function getInitialTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (THEMES.some((t) => t.id === saved)) return saved;
  } catch {
    // Ignore storage access errors in restricted contexts.
  }
  return "light";
}

/** Shared neutral operator header with route navigation and Light/Dark toggle. */
export default function AppHeader({ title, badge, subtitle }) {
  const [theme, setTheme] = useState(getInitialTheme);
  const { pathname } = useLocation();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
  }, [theme]);

  return (
    <header className="app-header">
      <div className="header-top">
        <div className="header-title">
          <h1>{title}</h1>
          {badge && <span className="concept">{badge}</span>}
        </div>
        <div className="segmented" role="group" aria-label="Color theme">
          {THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              className="segmented-btn"
              aria-pressed={theme === item.id}
              onClick={() => setTheme(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="header-bottom">
        {subtitle ? <p className="header-subtitle">{subtitle}</p> : <span />}
        <nav className="header-nav" aria-label="Workspace views">
          <Link to="/chat" className={`nav-link${pathname === "/chat" ? " active" : ""}`}>
            Chat
          </Link>
          <Link to="/dashboard" className={`nav-link${pathname === "/dashboard" ? " active" : ""}`}>
            Operator
          </Link>
        </nav>
      </div>
    </header>
  );
}
