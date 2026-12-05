import React, { useCallback, useEffect, useState } from "react";
import AppHeader from "./AppHeader";

export default function Dashboard() {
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
    <main className="page dashboard">
      <AppHeader
        title="RiverRush · Saturday 8 pm"
        subtitle={`${needsYou.length} need you · ${handled.length} handled`}
      />

      <div className="dashboard-body">
        {error && (
          <p role="alert" className="status-alert">
            {error}
          </p>
        )}

        {loading && <p className="muted-note">Loading enquiries…</p>}

        <section aria-labelledby="needs-you-heading" className="dashboard-section">
          <div className="section-head">
            <h2 id="needs-you-heading">Needs you</h2>
            <div className="section-actions">
              <span className="count-pill">{needsYou.length}</span>
              <button
                type="button"
                className="btn-secondary btn-compact"
                onClick={loadEnquiries}
                disabled={loading}
              >
                Refresh
              </button>
            </div>
          </div>

          {needsYou.length === 0 ? (
            <p className="empty-state">Nothing waiting on you right now.</p>
          ) : (
            <ul className="enquiry-list">
              {needsYou.map((item) => (
                <li key={item.id} className="enquiry-card enquiry-card--priority">
                  <div className="enquiry-meta">
                    <strong className="enquiry-name">{item.customer_name}</strong>
                    <span className="source-tag">
                      {item.source === "missed_call" ? "missed call" : "chat"}
                    </span>
                  </div>
                  {item.asked && <p className="enquiry-asked">{item.asked}</p>}
                  {(item.promised || item.alternative_offered) && (
                    <p className="enquiry-note">
                      {item.promised || item.alternative_offered}
                    </p>
                  )}
                  <div className="enquiry-actions">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => handleMarkDone(item.id)}
                      disabled={markingId === item.id}
                    >
                      {markingId === item.id ? "Saving..." : "Done"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="handled-heading" className="dashboard-section">
          <div className="section-head">
            <h2 id="handled-heading">Handled by assistant</h2>
            <span className="count-pill">{handled.length}</span>
          </div>

          {handled.length === 0 ? (
            <p className="empty-state">No handled enquiries yet.</p>
          ) : (
            <ul className="enquiry-list">
              {handled.map((item) => (
                <li key={item.id} className="enquiry-card enquiry-card--muted">
                  <div className="enquiry-meta">
                    <strong className="enquiry-name">{item.customer_name}</strong>
                    <span className="source-tag">
                      {item.source === "missed_call" ? "missed call" : "chat"}
                    </span>
                  </div>
                  {item.asked && <p className="enquiry-asked">{item.asked}</p>}
                  {(item.promised || item.alternative_offered) && (
                    <p className="enquiry-note">
                      {item.promised || item.alternative_offered}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
