import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ThemeSettingsPanel, ThemeToggle, useTheme } from "./ThemeSettings";

const INITIAL_OPENER = "Welcome to RiverRush! Which adventure are you interested in?";
const MISSED_CALL_OPENER = "Sorry we missed your call, how can I help?";

export default function Chat() {
  const { theme, corners } = useTheme();
  const [customerId, setCustomerId] = useState("aarav");
  const [source, setSource] = useState("chat");
  const [demoHours, setDemoHours] = useState(null);
  const [messages, setMessages] = useState([
    { role: "assistant", content: INITIAL_OPENER, needs_owner: false },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function sendMessage(text) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setError("");
    const userMsg = { role: "user", content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      const history = nextMessages.slice(0, -1).map(({ role, content }) => ({ role, content }));
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          message: trimmed,
          history,
          source,
          demoHours,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || "Thanks! We have noted your message.",
          needs_owner: Boolean(data.needs_owner),
        },
      ]);
    } catch {
      setError("Could not reach the assistant right now. Please try again.");
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage(input);
  }

  function handleSimulateMissedCall() {
    setSource("missed_call");
    setError("");
    setMessages([{ role: "assistant", content: MISSED_CALL_OPENER, needs_owner: false }]);
  }

  return (
    <main className={`page chat theme-${theme} corners-${corners}`}>
      <header>
        <div className="header-title">
          <h1>RiverRush Adventures</h1>
          <span className="concept">concept</span>
        </div>
        <div className="header-actions">
          <Link to="/temp-dashboard" className="header-link">
            Temp Dashboard
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <ThemeSettingsPanel />

      <details>
        <summary>Demo tools</summary>
        <div className="demo-tools">
          <label>
            Customer:{" "}
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              disabled={sending}
            >
              <option value="aarav">Aarav</option>
              <option value="meera">Meera</option>
              <option value="rohan">Rohan</option>
            </select>
          </label>

          <button type="button" onClick={handleSimulateMissedCall} disabled={sending}>
            Simulate missed call
          </button>

          <span className="demo-hours-group">
            Hours:{" "}
            {[
              { label: "In", value: "in" },
              { label: "Out", value: "out" },
              { label: "Auto", value: null },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setDemoHours(opt.value)}
                disabled={sending}
                aria-pressed={demoHours === opt.value}
              >
                {opt.label}
              </button>
            ))}
          </span>
        </div>
      </details>

      <ul className="messages" aria-label="Chat messages">
        {messages.map((msg, idx) => (
          <li
            key={idx}
            className={`bubble ${msg.role === "user" ? "user" : "assistant"}`}
          >
            <div>{msg.content}</div>
            {msg.needs_owner && (
              <div className="bubble-handoff">
                Handed off to owner
              </div>
            )}
          </li>
        ))}
        {sending && (
          <li className="bubble assistant is-typing">
            Typing…
          </li>
        )}
        <div ref={endRef} />
      </ul>

      {error && (
        <p role="alert" className="error-banner">
          {error}
        </p>
      )}

      <div className="quick-action-bar">
        <button
          type="button"
          className="quick-action-btn"
          onClick={() => sendMessage("I want to talk to a person")}
          disabled={sending}
        >
          Talk to a person
        </button>
      </div>

      <form className="composer" onSubmit={handleSubmit}>
        <input
          type="text"
          aria-label="Message"
          placeholder="Type a message"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={sending}
        />
        <button type="submit" disabled={sending || !input.trim()}>
          {sending ? "Sending..." : "Send"}
        </button>
      </form>
    </main>
  );
}
