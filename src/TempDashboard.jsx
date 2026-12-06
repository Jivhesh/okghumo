import React, { useEffect, useState } from "react";
import { Link } from "react-router";

export default function TempDashboard() {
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
    <main className="page" style={{ maxWidth: "600px", margin: "0 auto", padding: "16px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <h1 style={{ fontSize: "1.4rem", margin: "0 0 4px" }}>Temporary Dashboard</h1>
          <p style={{ margin: 0, opacity: 0.75, fontSize: "0.95rem" }}>
            Workflow check · RiverRush Adventures
          </p>
        </div>
        <Link to="/chat" style={{ fontSize: "0.95rem" }}>
          Back to Chat
        </Link>
      </header>

      <section
        style={{
          display: "grid",
          gap: "12px",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          marginBottom: "20px",
        }}
      >
        <div style={{ border: "1px solid #d1d5db", borderRadius: "10px", padding: "14px" }}>
          <div style={{ fontSize: "0.85rem", opacity: 0.7 }}>API Health</div>
          <strong style={{ fontSize: "1.2rem" }}>{health}</strong>
        </div>

        <div style={{ border: "1px solid #d1d5db", borderRadius: "10px", padding: "14px" }}>
          <div style={{ fontSize: "0.85rem", opacity: 0.7 }}>Enquiries Loaded</div>
          <strong style={{ fontSize: "1.2rem" }}>
            {enquiriesCount === null ? "loading..." : enquiriesCount}
          </strong>
        </div>
      </section>

      <nav style={{ display: "flex", gap: "12px" }}>
        <Link to="/chat">Open Chat</Link>
        <Link to="/dashboard">Open Operator Dashboard</Link>
      </nav>
    </main>
  );
}
