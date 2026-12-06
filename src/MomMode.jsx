import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ThemeToggle } from "./ThemeSettings";

const CHECKPOINTS = [
  {
    id: "checked_in",
    label: "Checked in",
    emoji: "🏕️",
    momTranslation: "Reached camp safely. Had chai. Phone battery: 84%.",
    memeTitle: "When Mom asks 'Pahunch gaya?' 0.2 seconds after you leave",
    memeCaption: "Yes Maa, I am alive, hydrated, and wearing a jacket.",
    sticker: "🫡 SAFE & SOUND",
    gifLabel: "😌 Mom BP: Normalizing...",
    anxietyLevel: 55,
  },
  {
    id: "gear_inspected",
    label: "Gear inspected",
    emoji: "🦺",
    momTranslation: "Helmet, life jacket & harness triple-checked by certified instructor.",
    memeTitle: "Instructor checking my harness like it's a NASA launch",
    memeCaption: "More straps than a parachute. Even gravity can't argue.",
    sticker: "🛡️ 100% BUBBLE-WRAPPED",
    gifLabel: "🪖 Helmet Mode: ON",
    anxietyLevel: 25,
  },
  {
    id: "jumped_all_good",
    label: "Jumped, all good",
    emoji: "🎉",
    momTranslation: "Completed the adventure! All limbs accounted for. Coming home for dinner.",
    memeTitle: "Me after surviving: 'That was easy.'",
    memeCaption: "Also me 5 minutes ago: *writing my will in my head*",
    sticker: "🏆 SURVIVED & THRIVING",
    gifLabel: "🕺 Victory Dance Unlocked!",
    anxietyLevel: 0,
  },
];

const BONUS_MEMES = [
  {
    tag: "STICKER",
    emoji: "🫶",
    title: "Maa's Blessings > Safety Harness",
    caption: "Statistically 100% effective since 1998.",
  },
  {
    tag: "MEME",
    emoji: "📞",
    title: "5 Missed Calls from Mom",
    caption: "Reason: You didn't reply to 'Khana khaya?' in 4 minutes.",
  },
  {
    tag: "GIF",
    emoji: "🌊",
    title: "Rafting Guide: 'Paddle forward!'",
    caption: "Me: *accidentally paddles into another dimension*",
  },
  {
    tag: "STICKER",
    emoji: "🧥",
    title: "Sweater Weather Check",
    caption: "Yes Mom, I wore layers. No, I didn't catch a cold.",
  },
];

export default function MomMode() {
  const [searchParams] = useSearchParams();
  const camperName = searchParams.get("name") || "Aarav";
  const activity = searchParams.get("activity") || "River Rafting (16 km)";

  const [viewMode, setViewMode] = useState("parent");
  const [completedIndex, setCompletedIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(() =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  );

  const currentCheckpoint = CHECKPOINTS[completedIndex] || CHECKPOINTS[0];

  const shareUrl = useMemo(() => {
    const base = typeof window !== "undefined" ? window.location.origin : "";
    return `${base}/mom-mode?name=${encodeURIComponent(camperName)}&activity=${encodeURIComponent(activity)}`;
  }, [camperName, activity]);

  function handleTapCheckpoint(idx) {
    setCompletedIndex(idx);
    setLastUpdated(
      new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  }

  function handleCopyLink() {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  }

  return (
    <div className="page-shell" style={{ color: "#f8fafc" }}>
      <header className="top-bar">
        <div className="brand-block">
          <span className="brand-badge">MOM MODE 💛</span>
          <div>
            <h1 className="brand-title">Live Parent Peace-of-Mind Tracker</h1>
            <p className="brand-subtitle">
              {camperName} · {activity} · Updated {lastUpdated}
            </p>
          </div>
        </div>
        <div className="top-actions">
          <button
            type="button"
            className="nav-pill"
            onClick={() => setViewMode(viewMode === "parent" ? "operator" : "parent")}
          >
            {viewMode === "parent" ? "🛠️ Switch to Operator POV" : "💛 Switch to Parent POV"}
          </button>
          <Link to="/chat" className="nav-pill">
            ← Back to Chat
          </Link>
          <Link to="/dashboard" className="nav-pill">
            Operator ERP
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mom-grid" style={{ display: "grid", gap: "1rem", maxWidth: 960, margin: "1.25rem auto", padding: "0 1rem" }}>
        {/* Parent Live Status Card */}
        <section className="card" style={{ padding: "1.25rem", borderRadius: "16px", background: "var(--card-bg, rgba(20, 24, 34, 0.85))", border: "1px solid var(--border-color, rgba(255,255,255,0.12))" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
            <div>
              <span style={{ fontSize: "0.85rem", opacity: 0.8 }}>LIVE STATUS FOR MOM & DAD</span>
              <h2 style={{ margin: "0.25rem 0", fontSize: "1.5rem" }}>
                {currentCheckpoint.emoji} {currentCheckpoint.label}
              </h2>
              <p style={{ margin: 0, opacity: 0.9 }}>{currentCheckpoint.momTranslation}</p>
            </div>
            <button type="button" className="nav-pill" onClick={handleCopyLink}>
              {copied ? "✅ Link Copied!" : "🔗 Share Mom Link"}
            </button>
          </div>

          {/* Mom-o-meter */}
          <div style={{ marginTop: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "0.35rem" }}>
              <span>Mom Anxiety Level</span>
              <strong>{currentCheckpoint.anxietyLevel}%</strong>
            </div>
            <div style={{ height: 10, borderRadius: 999, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
              <div
                style={{
                  width: `${currentCheckpoint.anxietyLevel}%`,
                  height: "100%",
                  background: currentCheckpoint.anxietyLevel === 0 ? "#22c55e" : "#f59e0b",
                  transition: "width 0.35s ease",
                }}
              />
            </div>
          </div>

          {/* Checkpoint Timeline */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.75rem", marginTop: "1.25rem" }}>
            {CHECKPOINTS.map((cp, idx) => {
              const done = idx <= completedIndex;
              return (
                <div
                  key={cp.id}
                  style={{
                    padding: "0.85rem",
                    borderRadius: "12px",
                    border: done ? "1px solid #22c55e" : "1px solid rgba(255,255,255,0.12)",
                    background: done ? "rgba(34, 197, 94, 0.14)" : "rgba(255,255,255,0.04)",
                  }}
                >
                  <div style={{ fontSize: "1.25rem" }}>{done ? "✅" : "⏳"} {cp.emoji}</div>
                  <div style={{ fontWeight: 700, marginTop: "0.25rem" }}>{cp.label}</div>
                  <div style={{ fontSize: "0.8rem", opacity: 0.8 }}>{cp.sticker}</div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Operator Tap Controls (Operator POV) */}
        {viewMode === "operator" && (
          <section className="card" style={{ padding: "1.1rem", borderRadius: "16px", background: "var(--card-bg, rgba(20, 24, 34, 0.85))", border: "1px solid var(--border-color, rgba(255,255,255,0.12))" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <div>
                <strong>Operator POV · Checkpoint Controls</strong>
                <span style={{ marginLeft: "0.5rem", fontSize: "0.85rem", opacity: 0.75 }}>
                  Tap a checkpoint to update Mom&apos;s screen live
                </span>
              </div>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                {CHECKPOINTS.map((cp, idx) => (
                  <button
                    key={cp.id}
                    type="button"
                    className="nav-pill"
                    onClick={() => handleTapCheckpoint(idx)}
                    style={{
                      fontWeight: idx === completedIndex ? 700 : 500,
                      outline: idx === completedIndex ? "2px solid #22c55e" : "none",
                    }}
                  >
                    {cp.emoji} {cp.label}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Meme, GIF & Sticker Reaction */}
        <section className="card" style={{ padding: "1.25rem", borderRadius: "16px", background: "var(--card-bg, rgba(20, 24, 34, 0.85))", border: "1px solid var(--border-color, rgba(255,255,255,0.12))" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
            <h3 style={{ margin: 0 }}>🎭 Live Meme &amp; Sticker Feed</h3>
            <span className="brand-badge">{currentCheckpoint.gifLabel}</span>
          </div>

          <div style={{ padding: "1rem", borderRadius: "12px", background: "rgba(255,255,255,0.06)", marginBottom: "1rem" }}>
            <div style={{ fontSize: "0.8rem", opacity: 0.75 }}>CURRENT CHECKPOINT MEME</div>
            <div style={{ fontSize: "1.1rem", fontWeight: 700, marginTop: "0.25rem" }}>
              {currentCheckpoint.memeTitle}
            </div>
            <div style={{ opacity: 0.9, marginTop: "0.2rem" }}>{currentCheckpoint.memeCaption}</div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
            {BONUS_MEMES.map((m) => (
              <div
                key={m.title}
                style={{
                  padding: "0.85rem",
                  borderRadius: "12px",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "1.4rem" }}>{m.emoji}</span>
                  <span style={{ fontSize: "0.7rem", padding: "0.15rem 0.45rem", borderRadius: 999, background: "rgba(255,255,255,0.12)" }}>
                    {m.tag}
                  </span>
                </div>
                <div style={{ fontWeight: 700, marginTop: "0.35rem", fontSize: "0.95rem" }}>{m.title}</div>
                <div style={{ fontSize: "0.82rem", opacity: 0.85, marginTop: "0.2rem" }}>{m.caption}</div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
