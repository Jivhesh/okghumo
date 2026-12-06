import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

const INITIAL_OPENER = "Welcome to RiverRush! Which adventure are you interested in?";
const MISSED_CALL_OPENER = "Sorry we missed your call, how can I help?";

export default function Chat() {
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
    <main className="page chat">
      <header>
        <h1>RiverRush Adventures</h1>
        <span className="concept">concept</span>
        <Link to="/temp-dashboard" style={{ marginLeft: "auto", fontSize: "0.9rem" }}>
          Temp Dashboard
        </Link>
      </header>

      <details>
        <summary>Demo tools</summary>
        <div className="demo-tools" style={{ display: "flex", flexWrap: "wrap", gap: "8px", padding: "8px 0" }}>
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

          <span>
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
                style={{ fontWeight: demoHours === opt.value ? "bold" : "normal", marginRight: "4px" }}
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
            style={{
              alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
              background: msg.role === "user" ? "#dcf8c6" : "#ffffff",
              marginLeft: msg.role === "user" ? "auto" : "0",
              maxWidth: "82%",
            }}
          >
            <div>{msg.content}</div>
            {msg.needs_owner && (
              <div style={{ fontSize: "0.75rem", opacity: 0.75, marginTop: "4px" }}>
                Handed off to owner
              </div>
            )}
          </li>
        ))}
        {sending && (
          <li className="bubble assistant" style={{ opacity: 0.7 }}>
            Typing…
          </li>
        )}
        <div ref={endRef} />
      </ul>

      {error && (
        <p role="alert" style={{ color: "#b91c1c", fontSize: "0.875rem", margin: "4px 12px" }}>
          {error}
        </p>
      )}

      <div style={{ padding: "0 12px 6px" }}>
        <button
          type="button"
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
