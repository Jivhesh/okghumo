import React, { useCallback, useEffect, useState } from "react";
import { ThemeSettingsPanel, ThemeToggle, useTheme } from "./ThemeSettings";

export default function Dashboard() {
  const { theme, corners } = useTheme();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [markingId, setMarkingId] = useState(null);

  const loadEnquiries = useCallback(async () => {
    try {
      const res = await fetch("/api/enquiries");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : []);
      setError("");
    } catch {
      setError("Could not load enquiries right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEnquiries();
    const timer = setInterval(loadEnquiries, 15000);
    return () => clearInterval(timer);
  }, [loadEnquiries]);

  async function handleMarkDone(id) {
    setMarkingId(id);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await loadEnquiries();
    } catch {
      setError("Could not update that enquiry. Please try again.");
    } finally {
      setMarkingId(null);
    }
  }

  const needsYou = enquiries.filter((e) => e.needs_owner);
  const handled = enquiries.filter((e) => !e.needs_owner);

  return (
    <main className={`page dashboard theme-${theme} corners-${corners}`}>
      <header>
        <div>
          <h1>RiverRush · Saturday 8 pm</h1>
          <p className="header-subtitle">
            {needsYou.length} need you · {handled.length} handled
          </p>
        </div>
        <div className="header-actions">
          <ThemeToggle />
        </div>
      </header>
      <ThemeSettingsPanel />

      {error && (
        <p role="alert" className="error-banner">
          {error}
        </p>
      )}

      {loading && <p className="dashboard-status">Loading enquiries…</p>}

      <section aria-labelledby="needs-you-heading">
        <h2 id="needs-you-heading">Needs you</h2>
        {needsYou.length === 0 ? (
          <p className="dashboard-empty">Nothing waiting on you right now.</p>
        ) : (
          <ul className="enquiry-list">
            {needsYou.map((item) => (
              <li key={item.id} className="enquiry-card enquiry-card--needs-you">
                <div className="enquiry-card-head">
                  <strong>{item.customer_name}</strong>
                  <small className="enquiry-source">
                    {item.source === "missed_call" ? "missed call" : "chat"}
                  </small>
                </div>
                {item.asked && <p className="enquiry-asked">{item.asked}</p>}
                {(item.promised || item.alternative_offered) && (
                  <p className="enquiry-promised">
                    {item.promised || item.alternative_offered}
                  </p>
                )}
                <button
                  type="button"
                  className="enquiry-btn"
                  onClick={() => handleMarkDone(item.id)}
                  disabled={markingId === item.id}
                >
                  {markingId === item.id ? "Saving..." : "Done"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="handled-heading">
        <h2 id="handled-heading">Handled by assistant</h2>
        {handled.length === 0 ? (
          <p className="dashboard-empty">No handled enquiries yet.</p>
        ) : (
          <ul className="enquiry-list">
            {handled.map((item) => (
              <li key={item.id} className="enquiry-card">
                <div className="enquiry-card-head">
                  <strong>{item.customer_name}</strong>
                  <small className="enquiry-source">
                    {item.source === "missed_call" ? "missed call" : "chat"}
                  </small>
                </div>
                {item.asked && <p className="enquiry-asked">{item.asked}</p>}
                {(item.promised || item.alternative_offered) && (
                  <p className="enquiry-promised">
                    {item.promised || item.alternative_offered}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
