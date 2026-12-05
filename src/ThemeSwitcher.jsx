import React, { useEffect, useState } from "react";

const THEMES = [
  { id: "river", label: "River" },
  { id: "sunset", label: "Sunset" },
  { id: "night", label: "Night" },
];

const STORAGE_KEY = "okghumo-theme";

function getInitialTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (THEMES.some((t) => t.id === saved)) return saved;
  } catch {
    // Ignore storage access errors in restricted contexts.
  }
  return "river";
}

/** Compact segmented control to switch between color themes. */
export default function ThemeSwitcher() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
  }, [theme]);

  return (
    <div className="theme-switcher" role="group" aria-label="Color theme">
      {THEMES.map((item) => (
        <button
          key={item.id}
          type="button"
          className="theme-btn"
          aria-pressed={theme === item.id}
          onClick={() => setTheme(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
