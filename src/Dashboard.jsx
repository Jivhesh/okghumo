import React, { useCallback, useEffect, useState } from "react";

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
    <main className="page dashboard" style={{ maxWidth: "600px", margin: "0 auto", padding: "16px", fontSize: "1.05rem" }}>
      <header style={{ marginBottom: "20px" }}>
        <h1 style={{ fontSize: "1.4rem", margin: "0 0 6px" }}>RiverRush · Saturday 8 pm</h1>
        <p style={{ margin: 0, opacity: 0.8 }}>
          {needsYou.length} need you · {handled.length} handled
        </p>
      </header>

      {error && (
        <p role="alert" style={{ color: "#b91c1c", marginBottom: "12px" }}>
          {error}
        </p>
      )}

      {loading && <p>Loading enquiries…</p>}

      <section aria-labelledby="needs-you-heading" style={{ marginBottom: "28px" }}>
        <h2 id="needs-you-heading" style={{ fontSize: "1.15rem", marginBottom: "10px" }}>
          Needs you
        </h2>
        {needsYou.length === 0 ? (
          <p style={{ opacity: 0.7 }}>Nothing waiting on you right now.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "12px" }}>
            {needsYou.map((item) => (
              <li
                key={item.id}
                style={{
                  border: "1px solid #d1d5db",
                  borderRadius: "10px",
                  padding: "14px",
                  background: "#fffbeb",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "8px" }}>
                  <strong>{item.customer_name}</strong>
                  <small style={{ opacity: 0.7 }}>
                    {item.source === "missed_call" ? "missed call" : "chat"}
                  </small>
                </div>
                {item.asked && <p style={{ margin: "8px 0 4px" }}>{item.asked}</p>}
                {(item.promised || item.alternative_offered) && (
                  <p style={{ margin: "4px 0 10px", opacity: 0.85 }}>
                    {item.promised || item.alternative_offered}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => handleMarkDone(item.id)}
                  disabled={markingId === item.id}
                  style={{ padding: "8px 14px", fontSize: "1rem", cursor: "pointer" }}
                >
                  {markingId === item.id ? "Saving..." : "Done"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="handled-heading">
        <h2 id="handled-heading" style={{ fontSize: "1.15rem", marginBottom: "10px" }}>
          Handled by assistant
        </h2>
        {handled.length === 0 ? (
          <p style={{ opacity: 0.7 }}>No handled enquiries yet.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "12px" }}>
            {handled.map((item) => (
              <li
                key={item.id}
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "10px",
                  padding: "14px",
                  background: "#ffffff",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "8px" }}>
                  <strong>{item.customer_name}</strong>
                  <small style={{ opacity: 0.7 }}>
                    {item.source === "missed_call" ? "missed call" : "chat"}
                  </small>
                </div>
                {item.asked && <p style={{ margin: "8px 0 4px" }}>{item.asked}</p>}
                {(item.promised || item.alternative_offered) && (
                  <p style={{ margin: "4px 0 0", opacity: 0.85 }}>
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
