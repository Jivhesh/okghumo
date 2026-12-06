import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { ThemeToggle, useTheme } from "./ThemeSettings";
import "./theme.css";

function formatTime(timeStr) {
  if (!timeStr) return "";
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${suffix}`;
}

function formatRelativeTime(isoStr) {
  if (!isoStr) return "just now";
  const diffMin = Math.max(0, Math.floor((Date.now() - new Date(isoStr).getTime()) / 60000));
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

function extractMemorySnapshot(enq) {
  const prefs = enq.customer_preferences || {};
  const text = [enq.asked, enq.promised, enq.alternative_offered].filter(Boolean).join(" ");
  const lower = text.toLowerCase();

  let activity = prefs.activity || "General";
  let price = prefs.price_inr || null;
  if (!prefs.activity) {
    if (lower.includes("rafting")) { activity = "River rafting"; price = price || 1400; }
    else if (lower.includes("camping")) { activity = "Riverside camping"; price = price || 1800; }
    else if (lower.includes("trek")) { activity = "Trekking"; price = price || 900; }
    else if (lower.includes("bungee")) { activity = "Bungee jumping"; price = price || 3700; }
  }

  const timeMatch = text.match(/\b(\d{1,2}(?::\d{2})?\s?(?:am|pm))\b/i);
  const slotTime = prefs.slot_time || (timeMatch ? timeMatch[1] : "Flexible");
  const groupMatch = text.match(/\b(\d+)\s*(?:people|persons|guests|pax|friends)\b/i);
  const groupSize = prefs.group_size || (groupMatch ? `${groupMatch[1]} guests` : "1+ guest");

  return {
    activity,
    slotTime,
    groupSize,
    quotedPrice: price ? `₹${Number(price).toLocaleString("en-IN")}` : "₹—",
  };
}

const INITIAL_FAQS = [
  {
    id: "gopro",
    question: "Do you allow GoPro chest mounts?",
    answer: "",
    saved: false,
  },
  {
    id: "locker",
    question: "Is there a locker for phones at the rafting start point?",
    answer: "",
    saved: false,
  },
];

export default function Dashboard() {
  const [metrics, setMetrics] = useState({
    needs_you: 0,
    handled_by_ai: 0,
    pending: 0,
    est_value_captured: 0,
    missed_calls_saved: 0,
  });
  const [slots, setSlots] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [triageTab, setTriageTab] = useState("needs_you");
  const [resolvingId, setResolvingId] = useState(null);
  const [drawerEnquiry, setDrawerEnquiry] = useState(null);
  const [faqOpen, setFaqOpen] = useState(false);
  const [faqItems, setFaqItems] = useState(INITIAL_FAQS);
  const [cancelledSlotIds, setCancelledSlotIds] = useState({});
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [slotBusy, setSlotBusy] = useState(false);
  const [banner, setBanner] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeNav, setActiveNav] = useState("frontdesk");

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setMetrics(
        data.metrics || {
          needs_you: 0,
          handled_by_ai: 0,
          pending: 0,
          est_value_captured: 0,
          missed_calls_saved: 0,
        }
      );
      const nextSlots = Array.isArray(data.slots) ? data.slots : [];
      const nextEnquiries = Array.isArray(data.enquiries) ? data.enquiries : [];
      setSlots(nextSlots);
      setEnquiries(nextEnquiries);
      setSelectedSlot((prev) =>
        prev ? nextSlots.find((s) => s.id === prev.id) || null : null
      );
      setDrawerEnquiry((prev) =>
        prev ? nextEnquiries.find((e) => e.id === prev.id) || null : null
      );
      setError("");
    } catch {
      setError("Could not load dashboard right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    const timer = setInterval(loadDashboard, 15000);
    async function handleResolveEnquiry(enquiryId) {
    setResolvingId(enquiryId);
    setError("");
    try {
      const res = await fetch("/api/dashboard", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resolve_enquiry", enquiry_id: enquiryId }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await loadDashboard();
    } catch {
      setError("Could not mark enquiry as resolved.");
    } finally {
      setResolvingId(null);
    }
  }

  function handleFaqAnswerChange(id, value) {
    setFaqItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, answer: value, saved: false } : item))
    );
  }

  function handleSaveFaq(id) {
    setFaqItems((prev) =>
      prev.map((item) =>
        item.id === id && item.answer.trim() ? { ...item, saved: true } : item
      )
    );
  }

  const needsYouList = enquiries.filter((e) => e.status_bucket === "needs_you");
  const pendingList = enquiries.filter((e) => e.status_bucket === "pending");
  const handledList = enquiries.filter((e) => e.status_bucket === "handled");
  const visibleEnquiries =
    triageTab === "needs_you"
      ? needsYouList
      : triageTab === "pending"
      ? pendingList
      : handledList;

  return () => clearInterval(timer);
  }, [loadDashboard]);

  async function handleUpdateSlot(slotId, delta) {
    setSlotBusy(true);
    setError("");
    try {
      const res = await fetch("/api/dashboard", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_slot", slot_id: slotId, delta }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await loadDashboard();
    } catch {
      setError("Could not update slot seats.");
    } finally {
      setSlotBusy(false);
    }
  }

  async function handleCancelSlot(slot) {
    setSlotBusy(true);
    setError("");
    try {
      const res = await fetch("/api/dashboard", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel_slot", slot_id: slot.id }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setCancelledSlotIds((prev) => ({ ...prev, [slot.id]: true }));
      setSelectedSlot(null);
      setBanner(
        `Cancelled ${slot.activity_name} (${formatTime(slot.start_time)}). Auto-reschedule sent to ${data.affected_enquiries ?? 0} enquiries.`
      );
      await loadDashboard();
    } catch {
      setError("Could not cancel slot.");
    } finally {
      setSlotBusy(false);
    }
  }

  async function handleResolveEnquiry(enquiryId) {
    setResolvingId(enquiryId);
    setError("");
    try {
      const res = await fetch("/api/dashboard", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resolve_enquiry", enquiry_id: enquiryId }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await loadDashboard();
    } catch {
      setError("Could not mark enquiry as resolved.");
    } finally {
      setResolvingId(null);
    }
  }

  function handleFaqAnswerChange(id, value) {
    setFaqItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, answer: value, saved: false } : item))
    );
  }

  function handleSaveFaq(id) {
    setFaqItems((prev) =>
      prev.map((item) =>
        item.id === id && item.answer.trim() ? { ...item, saved: true } : item
      )
    );
  }

  const needsYouList = enquiries.filter((e) => e.status_bucket === "needs_you");
  const pendingList = enquiries.filter((e) => e.status_bucket === "pending");
  const handledList = enquiries.filter((e) => e.status_bucket === "handled");
  const visibleEnquiries =
    triageTab === "needs_you"
      ? needsYouList
      : triageTab === "pending"
      ? pendingList
      : handledList;

  const { theme, corners } = useTheme();
  return (
    <div
      className={`erp-shell page theme-${theme} corners-${corners}`}
      style={{
        backgroundAttachment: "fixed",
        color: "#f8fafc",
        "--bg-page": "rgba(15, 23, 42, 0.72)",
        "--bg-card": "rgba(20, 24, 34, 0.85)",
        "--bg-surface": "rgba(20, 24, 34, 0.85)",
        "--text-primary": "#f8fafc",
        "--text-secondary": "#cbd5e1",
        "--border-default": "1px solid rgba(255, 255, 255, 0.14)",
      }}
    >
      <aside className="erp-sidebar" aria-label="Primary navigation">
        <div>
          <div style={{ fontSize: "20px", fontWeight: 700, color: "var(--brand-accent)" }}>
            OkGhumo
          </div>
          <div
            style={{
              marginTop: "8px",
              display: "inline-block",
              padding: "4px 10px",
              borderRadius: "6px",
              background: "var(--bg-page)",
              border: "var(--border-default)",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            RiverRush Adventures
          </div>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <button
            type="button"
            className={`erp-nav-item ${activeNav === "frontdesk" ? "active" : ""}`}
            onClick={() => setActiveNav("frontdesk")}
          >
            <span>AI Frontdesk</span>
            {metrics.needs_you > 0 && (
              <span className="erp-badge-red">{metrics.needs_you}</span>
            )}
          </button>

          <button
            type="button"
            className={`erp-nav-item ${activeNav === "slots" ? "active" : ""}`}
            onClick={() => setActiveNav("slots")}
          >
            <span>Live Slots</span>
          </button>

          <Link to="/mom-mode" className="erp-nav-item" style={{ textDecoration: "none" }}>
            <span>💛 Mom Mode</span>
          </Link>

          <div style={{ marginTop: "8px" }}>
            <ThemeToggle />
          </div>

          <button
            type="button"
            className="erp-nav-item"
            onClick={() => setActiveNav("erp")}
          >
            <span>Bookings &amp; Check-ins</span>
            <span className="erp-badge-muted">Existing ERP</span>
          </button>
        </nav>
      </aside>

      <header className="erp-mobile-header">
        <div>
          <strong style={{ color: "var(--brand-accent)" }}>OkGhumo</strong>
          <span style={{ marginLeft: "8px", fontSize: "14px", color: "var(--text-secondary)" }}>
            RiverRush
          </span>
        </div>
        <Link to="/chat" className="erp-pill-link">
          Open Customer Chat ↗
        </Link>
      </header>

      <main className="erp-main">
        <div className="erp-topbar">
          <div>
            <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 700 }}>
              Saturday 8 PM Pulse
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "14px", color: "var(--text-secondary)" }}>
              AI Frontdesk · RiverRush Adventures
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            <button type="button" className="erp-pill-link" onClick={loadDashboard} style={{ cursor: "pointer" }}>
              ↻ Refresh
            </button>
            <Link to="/mom-mode" className="erp-pill-link">
              💛 Mom Mode
            </Link>
            <Link to="/chat" className="erp-pill-link">
              Open Customer Chat ↗
            </Link>
          </div>
        </div>

        {banner && (
          <div role="status" className="erp-banner">
            <span>{banner}</span>
            <button type="button" className="erp-btn" onClick={() => setBanner("")}>
              Dismiss
            </button>
          </div>
        )}

        {error && (
          <p role="alert" style={{ color: "var(--badge-red-text)", marginBottom: "16px" }}>
            {error}
          </p>
        )}

        {loading && <p style={{ color: "var(--text-secondary)" }}>Loading dashboard…</p>}

        <section aria-label="8 PM Pulse Strip" className="pulse-grid">
          <div className="erp-card">
            <div className="pulse-label">Needs You</div>
            <div className="pulse-value red">{metrics.needs_you}</div>
          </div>

          <div className="erp-card">
            <div className="pulse-label">Handled by AI</div>
            <div className="pulse-value green">{metrics.handled_by_ai}</div>
          </div>

          <div className="erp-card">
            <div className="pulse-label">Est. Value Captured</div>
            <div className="pulse-value">
              ₹{Number(metrics.est_value_captured || 0).toLocaleString("en-IN")}
            </div>
          </div>

          <div className="erp-card">
            <div className="pulse-label">Missed Calls Saved</div>
            <div className="pulse-value">{metrics.missed_calls_saved}</div>
          </div>
        </section>

        <section aria-labelledby="live-slots-heading">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "10px" }}>
            <h2 id="live-slots-heading" style={{ margin: 0, fontSize: "18px", fontWeight: 600 }}>
              Live Slot Control Bar
            </h2>
            <span style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
              Tap a slot to adjust or cancel
            </span>
          </div>

          {slots.length === 0 && !loading ? (
            <div className="erp-card" style={{ color: "var(--text-secondary)" }}>
              No slots scheduled for today.
            </div>
          ) : (
            <div className="slots-strip">
              {slots.map((slot) => {
                const isCancelled = Boolean(cancelledSlotIds[slot.id]);
                const dotClass = isCancelled
                  ? "cancelled"
                  : slot.remaining === 0
                  ? "full"
                  : "open";

                async function handleResolveEnquiry(enquiryId) {
    setResolvingId(enquiryId);
    setError("");
    try {
      const res = await fetch("/api/dashboard", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resolve_enquiry", enquiry_id: enquiryId }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await loadDashboard();
    } catch {
      setError("Could not mark enquiry as resolved.");
    } finally {
      setResolvingId(null);
    }
  }

  function handleFaqAnswerChange(id, value) {
    setFaqItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, answer: value, saved: false } : item))
    );
  }

  function handleSaveFaq(id) {
    setFaqItems((prev) =>
      prev.map((item) =>
        item.id === id && item.answer.trim() ? { ...item, saved: true } : item
      )
    );
  }

  const needsYouList = enquiries.filter((e) => e.status_bucket === "needs_you");
  const pendingList = enquiries.filter((e) => e.status_bucket === "pending");
  const handledList = enquiries.filter((e) => e.status_bucket === "handled");
  const visibleEnquiries =
    triageTab === "needs_you"
      ? needsYouList
      : triageTab === "pending"
      ? pendingList
      : handledList;

  return (
                  <button
                    key={slot.id}
                    type="button"
                    className="slot-chip"
                    onClick={() => setSelectedSlot(slot)}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                      <strong style={{ fontSize: "15px" }}>{slot.activity_name}</strong>
                      <span className={`slot-dot ${dotClass}`} />
                    </div>
                    <div style={{ fontSize: "14px", color: "var(--text-secondary)", marginBottom: "4px" }}>
                      {formatTime(slot.start_time)}
                    </div>
                    <div style={{ fontSize: "14px", fontWeight: 600 }}>
                      {isCancelled ? "Cancelled" : `${slot.remaining} / ${slot.capacity} left`}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section aria-labelledby="triage-heading" style={{ marginBottom: "24px" }}>
          <h2 id="triage-heading" style={{ margin: "0 0 12px", fontSize: "18px", fontWeight: 600 }}>
            Enquiry Triage Feed
          </h2>

          <div className="triage-tabs" role="tablist" aria-label="Enquiry buckets">
            <button
              type="button"
              role="tab"
              aria-selected={triageTab === "needs_you"}
              className={`triage-tab ${triageTab === "needs_you" ? "active" : ""}`}
              onClick={() => setTriageTab("needs_you")}
            >
              Needs You ({needsYouList.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={triageTab === "pending"}
              className={`triage-tab ${triageTab === "pending" ? "active" : ""}`}
              onClick={() => setTriageTab("pending")}
            >
              Pending ({pendingList.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={triageTab === "handled"}
              className={`triage-tab ${triageTab === "handled" ? "active" : ""}`}
              onClick={() => setTriageTab("handled")}
            >
              Handled by AI ({handledList.length})
            </button>
          </div>

          {visibleEnquiries.length === 0 ? (
            <div className="erp-card" style={{ color: "var(--text-secondary)" }}>
              No enquiries in this bucket right now.
            </div>
          ) : (
            <div className="triage-list">
              {visibleEnquiries.map((enq) => {
                const mem = extractMemorySnapshot(enq);
                const reasonLabel =
                  enq.handoff_reason ||
                  (enq.source === "missed_call"
                    ? "Missed Call"
                    : enq.status_bucket === "handled"
                    ? "AI Handled"
                    : "In Progress");
                const pillClass =
                  enq.status_bucket === "needs_you"
                    ? "reason-pill"
                    : enq.status_bucket === "pending"
                    ? "reason-pill amber"
                    : "reason-pill green";

                return (
                  <article key={enq.id} className="action-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px", flexWrap: "wrap" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <strong style={{ fontSize: "17px" }}>{enq.customer_name}</strong>
                        <span className="erp-badge-muted">Direct Tourist</span>
                        <span style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
                          {formatRelativeTime(enq.updated_at)}
                        </span>
                      </div>
                      <span className={pillClass}>{reasonLabel}</span>
                    </div>

                    <div className="memory-chips">
                      <span className="memory-chip">{mem.activity}</span>
                      <span className="memory-chip">{mem.slotTime}</span>
                      <span className="memory-chip">{mem.groupSize}</span>
                      <span className="memory-chip">{mem.quotedPrice}</span>
                    </div>

                    <p style={{ margin: "0 0 14px", fontWeight: 600, fontSize: "16px" }}>
                      {enq.promised || enq.alternative_offered || enq.asked || "Enquiry logged."}
                    </p>

                    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                      {enq.status_bucket !== "handled" && (
                        <button
                          type="button"
                          className="erp-btn erp-btn-danger"
                          disabled={resolvingId === enq.id}
                          onClick={() => handleResolveEnquiry(enq.id)}
                        >
                          {resolvingId === enq.id ? "Saving..." : "Mark Resolved"}
                        </button>
                      )}
                      <button
                        type="button"
                        className="erp-btn"
                        onClick={() => setDrawerEnquiry(enq)}
                      >
                        View Full Chat
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section aria-label="Approve New FAQ" className="erp-card">
          <button
            type="button"
            className="erp-btn"
            style={{ width: "100%", justifyContent: "space-between", border: "none", padding: 0 }}
            aria-expanded={faqOpen}
            onClick={() => setFaqOpen((prev) => !prev)}
          >
            <strong style={{ fontSize: "16px" }}>
              Unanswered Questions ({faqItems.length})
            </strong>
            <span style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
              {faqOpen ? "Hide ▲" : "Review & Approve ▼"}
            </span>
          </button>

          {faqOpen && (
            <div style={{ display: "grid", gap: "16px", marginTop: "16px" }}>
              {faqItems.map((item) => (
                <div key={item.id} style={{ borderTop: "var(--border-default)", paddingTop: "14px" }}>
                  <p style={{ margin: "0 0 8px", fontWeight: 600 }}>{item.question}</p>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <input
                      type="text"
                      className="faq-input"
                      style={{ flex: "1 1 240px" }}
                      placeholder="Type operator rule or answer..."
                      value={item.answer}
                      onChange={(e) => handleFaqAnswerChange(item.id, e.target.value)}
                    />
                    <button
                      type="button"
                      className="erp-btn"
                      onClick={() => handleSaveFaq(item.id)}
                    >
                      Save to AI Memory
                    </button>
                  </div>
                  {item.saved && (
                    <div
                      style={{
                        marginTop: "8px",
                        display: "inline-block",
                        padding: "4px 10px",
                        borderRadius: "6px",
                        background: "var(--badge-green-bg)",
                        color: "var(--badge-green-text)",
                        fontSize: "14px",
                        fontWeight: 600,
                      }}
                    >
                      Saved to AI Rules
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <nav className="erp-bottom-nav" aria-label="Mobile navigation">
        <button
          type="button"
          className={`erp-nav-item ${activeNav === "frontdesk" ? "active" : ""}`}
          onClick={() => setActiveNav("frontdesk")}
        >
          <span>AI Frontdesk</span>
          {metrics.needs_you > 0 && (
            <span className="erp-badge-red">{metrics.needs_you}</span>
          )}
        </button>

        <button
          type="button"
          className={`erp-nav-item ${activeNav === "slots" ? "active" : ""}`}
          onClick={() => setActiveNav("slots")}
        >
          <span>Live Slots</span>
        </button>

        <button
          type="button"
          className="erp-nav-item"
          onClick={() => setActiveNav("erp")}
        >
          <span>ERP</span>
        </button>
      </nav>

      {selectedSlot && (
        <div
          className="erp-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="slot-modal-title"
          onClick={() => !slotBusy && setSelectedSlot(null)}
        >
          <div className="erp-modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
              <div>
                <h3 id="slot-modal-title" style={{ margin: 0, fontSize: "18px" }}>
                  {selectedSlot.activity_name}
                </h3>
                <p style={{ margin: "4px 0 0", fontSize: "14px", color: "var(--text-secondary)" }}>
                  {formatTime(selectedSlot.start_time)} ·{" "}
                  {cancelledSlotIds[selectedSlot.id]
                    ? "Cancelled"
                    : `${selectedSlot.remaining} / ${selectedSlot.capacity} seats left`}
                </p>
              </div>
              <button
                type="button"
                className="erp-btn"
                onClick={() => setSelectedSlot(null)}
                disabled={slotBusy}
              >
                Close
              </button>
            </div>

            <div style={{ display: "flex", gap: "10px", marginBottom: "14px" }}>
              <button
                type="button"
                className="erp-btn"
                style={{ flex: 1 }}
                disabled={slotBusy || selectedSlot.remaining <= 0}
                onClick={() => handleUpdateSlot(selectedSlot.id, -1)}
              >
                -1 Seat
              </button>
              <button
                type="button"
                className="erp-btn"
                style={{ flex: 1 }}
                disabled={slotBusy || selectedSlot.remaining >= selectedSlot.capacity}
                onClick={() => handleUpdateSlot(selectedSlot.id, 1)}
              >
                +1 Seat
              </button>
            </div>

            <button
              type="button"
              className="erp-btn erp-btn-danger"
              style={{ width: "100%" }}
              disabled={slotBusy || Boolean(cancelledSlotIds[selectedSlot.id])}
              onClick={() => handleCancelSlot(selectedSlot)}
            >
              {cancelledSlotIds[selectedSlot.id]
                ? "Cancelled"
                : "Cancel Slot & Auto-Reschedule All"}
            </button>
          </div>
        </div>
      )}

      {drawerEnquiry && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-title"
          onClick={() => setDrawerEnquiry(null)}
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
              <h3 id="drawer-title" style={{ margin: 0, fontSize: "18px" }}>
                {drawerEnquiry.customer_name} · Full Chat
              </h3>
              <button type="button" className="erp-btn" onClick={() => setDrawerEnquiry(null)}>
                Close
              </button>
            </div>

            <div className="erp-card" style={{ background: "var(--bg-page)" }}>
              <div style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "6px", fontWeight: 600 }}>
                Customer Memory Card
              </div>
              <div className="memory-chips" style={{ margin: 0 }}>
                {Object.values(extractMemorySnapshot(drawerEnquiry)).map((val, idx) => (
                  <span key={idx} className="memory-chip" style={{ background: "var(--bg-surface)" }}>
                    {val}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {(drawerEnquiry.messages || []).length === 0 ? (
                <p style={{ color: "var(--text-secondary)", margin: 0 }}>
                  No chat messages recorded yet.
                </p>
              ) : (
                drawerEnquiry.messages.map((msg) => (
                  <div key={msg.id} className={`chat-bubble ${msg.role}`}>
                    <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "4px" }}>
                      {msg.role === "user" ? drawerEnquiry.customer_name : "AI Assistant"}
                    </div>
                    <div>{msg.content}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
