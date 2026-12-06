import React, { createContext, useContext, useEffect, useState } from "react";
import { Link, useLocation } from "react-router";

export const THEMES = [
  {
    id: "trek",
    name: "Misty Pine Trek",
    hint: "Mountain trail backdrop & soft sage",
    swatches: ["#cfe2da", "#247761", "#fcfefd"],
  },
  {
    id: "rafting",
    name: "Whitewater Rapids",
    hint: "River rafting backdrop & crisp emerald",
    swatches: ["#99d0c6", "#0f6e5c", "#ffffff"],
  },
  {
    id: "sunset",
    name: "Canyon Sunset",
    hint: "Golden ridge hiker & warm terracotta",
    swatches: ["#f4b892", "#c24d2d", "#fffdfb"],
  },
  {
    id: "night",
    name: "Himalayan Night Camp",
    hint: "Twilight tent backdrop & mint glow",
    swatches: ["#0d1924", "#32c896", "#141e24"],
  },
];

export const CORNER_STYLES = [
  { id: "subtle", label: "Subtle" },
  { id: "crisp", label: "Crisp" },
  { id: "soft", label: "Extra Soft" },
];

const THEME_STORAGE_KEY = "okghumo.theme";
const CORNERS_STORAGE_KEY = "okghumo.corners";

const LEGACY_THEME_MAP = {
  soft: "trek",
  river: "rafting",
  ocean: "rafting",
  midnight: "night",
};

const VALID_THEMES = new Set(THEMES.map((t) => t.id));
const VALID_CORNERS = new Set(CORNER_STYLES.map((c) => c.id));

function readStoredValue(key, validSet, fallback, legacyMap = null) {
  try {
    const raw = window.localStorage.getItem(key);
    const value = legacyMap && raw ? (legacyMap[raw] || raw) : raw;
    return value && validSet.has(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function writeStoredValue(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

export function applyThemeClasses(theme, corners) {
  const root = document.documentElement;
  for (const t of [...THEMES.map((x) => x.id), "soft", "river", "ocean", "midnight"]) {
    root.classList.remove(`theme-${t}`);
  }
  for (const c of CORNER_STYLES) {
    root.classList.remove(`corners-${c.id}`);
  }
  root.classList.add(`theme-${theme}`, `corners-${corners}`);
  if (theme === "trek") root.classList.add("theme-soft");
  root.setAttribute("data-theme", theme);
  root.setAttribute("data-corners", corners);
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() =>
    readStoredValue(THEME_STORAGE_KEY, VALID_THEMES, "trek", LEGACY_THEME_MAP)
  );
  const [corners, setCorners] = useState(() =>
    readStoredValue(CORNERS_STORAGE_KEY, VALID_CORNERS, "subtle")
  );
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    applyThemeClasses(theme, corners);
    writeStoredValue(THEME_STORAGE_KEY, theme);
    writeStoredValue(CORNERS_STORAGE_KEY, corners);
  }, [theme, corners]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        corners,
        setCorners,
        settingsOpen,
        setSettingsOpen,
        toggleSettings: () => setSettingsOpen((open) => !open),
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}

export function ThemeToggle() {
  const { settingsOpen, toggleSettings } = useTheme();

  return (
    <button
      type="button"
      className="settings-toggle"
      aria-expanded={settingsOpen}
      aria-controls="theme-settings-panel"
      onClick={toggleSettings}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
      <span>Settings</span>
    </button>
  );
}

export function ThemeSettingsPanel() {
  const { theme, setTheme, corners, setCorners, settingsOpen } = useTheme();
  const { pathname } = useLocation();

  if (!settingsOpen) return null;

  return (
    <div
      id="theme-settings-panel"
      className="settings-panel"
      role="region"
      aria-label="Appearance settings"
    >
      <div>
        <div className="settings-label">Theme</div>
        <div className="theme-grid" role="radiogroup" aria-label="Color theme">
          {THEMES.map((item) => {
            const active = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={active}
                className={`theme-option${active ? " is-active" : ""}`}
                onClick={() => setTheme(item.id)}
              >
                <span className="theme-swatches" aria-hidden="true">
                  {item.swatches.map((color, idx) => (
                    <span
                      key={idx}
                      className="swatch-dot"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                  {active && <span className="theme-check">Active</span>}
                </span>
                <span className="theme-name">{item.name}</span>
                <span className="theme-hint">{item.hint}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="settings-row">
        <div>
          <div className="settings-label">Corners</div>
          <div className="segmented-group" role="radiogroup" aria-label="Corner roundness">
            {CORNER_STYLES.map((style) => {
              const active = corners === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`segmented-btn${active ? " is-active" : ""}`}
                  onClick={() => setCorners(style.id)}
                >
                  {style.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="settings-label">Screen</div>
          <nav className="nav-pills" aria-label="View switcher">
            <Link
              to="/chat"
              className={`nav-pill${pathname === "/chat" ? " is-active" : ""}`}
            >
              Chat
            </Link>
            <Link
              to="/dashboard"
              className={`nav-pill${pathname === "/dashboard" ? " is-active" : ""}`}
            >
              Dashboard
            </Link>
            <Link
              to="/temp-dashboard"
              className={`nav-pill${pathname === "/temp-dashboard" ? " is-active" : ""}`}
            >
              Temp
            </Link>
          </nav>
        </div>
      </div>
    </div>
  );
}
