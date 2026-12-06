import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ThemeSettingsPanel, ThemeToggle, useTheme } from "./ThemeSettings";

const INITIAL_OPENER = "Welcome to RiverRush! Which adventure are you interested in?";
const MISSED_CALL_OPENER = "Sorry we missed your call, how can I help?";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

const LANGUAGES = [
  { label: "English", speechLang: "en-IN", opener: INITIAL_OPENER },
  { label: "Hinglish", speechLang: "en-IN", opener: "RiverRush mein aapka swagat hai! Aap kis adventure mein interested hain?" },
  { label: "Hindi", speechLang: "hi-IN", opener: "RiverRush में आपका स्वागत है! आप किस एडवेंचर में रुचि रखते हैं?" },
  { label: "Marathi", speechLang: "mr-IN", opener: "RiverRush मध्ये आपले स्वागत आहे! तुम्हाला कोणत्या अ‍ॅडव्हेंचरमध्ये रस आहे?" },
  { label: "Gujarati", speechLang: "gu-IN", opener: "RiverRush માં તમારું સ્વાગत છે! તમને કયા એડવેન્ચરમાં રસ છે?" },
  { label: "Tamil", speechLang: "ta-IN", opener: "RiverRush-க்கு வரவேற்கிறோம்! எந்த சாகசத்தில் உங்களுக்கு ஆர்வம் உள்ளது?" },
  { label: "Kannada", speechLang: "kn-IN", opener: "RiverRush ಗೆ ಸುಸ್ವಾಗತ! ನಿಮಗೆ ಯಾವ ಸಾಹಸದಲ್ಲಿ ಆಸಕ್ತಿ ಇದೆ?" },
];

export default function Chat() {
  const { theme, corners } = useTheme();
  const [customerId, setCustomerId] = useState("aarav");
  const [source, setSource] = useState("chat");
  const [demoHours, setDemoHours] = useState(null);
  const [messages, setMessages] = useState([
    { role: "assistant", content: INITIAL_OPENER, needs_owner: false },
  ]);
  const [input, setInput] = useState("");
  const [imageAttachment, setImageAttachment] = useState(null);
  const [voiceNote, setVoiceNote] = useState(null);
  const [recordingMode, setRecordingMode] = useState(null); // null | "speech" | "audio"
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [language, setLanguage] = useState("English");
  const [error, setError] = useState("");

  const endRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);
  const speechBaseRef = useRef("");
  const recordingSecondsRef = useRef(0);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    return () => {
      stopActiveVoiceCapture();
    };
  }, []);

  function clearRecordingTimer() {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
  }

  function releaseMediaStream() {
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
  }

  function stopActiveVoiceCapture() {
    clearRecordingTimer();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped recognition instances.
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore stop errors on inactive recorder.
      }
    }
    releaseMediaStream();
    setRecordingMode(null);
  }

  function handleImageSelect(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, WebP, or GIF).");
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setError(
        `Image exceeds the 5 MB limit (selected: ${formatBytes(file.size)}). Please choose a smaller photo.`
      );
      return;
    }

    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      setImageAttachment({
        name: file.name,
        size: file.size,
        dataUrl: String(reader.result || ""),
      });
    };
    reader.onerror = () => {
      setError("Could not read that image file. Please try another photo.");
    };
    reader.readAsDataURL(file);
  }

  async function handleToggleMic() {
    if (sending) return;

    if (recordingMode) {
      stopActiveVoiceCapture();
      return;
    }

    setError("");
    const SpeechRecognition =
      typeof window !== "undefined" &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = "en-IN";
        recognition.continuous = true;
        recognition.interimResults = true;
        speechBaseRef.current = input.trim();
        recordingSecondsRef.current = 0;
        setRecordingSeconds(0);
        setRecordingMode("speech");

        recordingTimerRef.current = setInterval(() => {
          recordingSecondsRef.current += 1;
          setRecordingSeconds(recordingSecondsRef.current);
        }, 1000);

        recognition.onresult = (event) => {
          let transcript = "";
          for (let i = 0; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          const base = speechBaseRef.current;
          const combined = [base, transcript.trim()].filter(Boolean).join(" ");
          setInput(combined);
        };

        recognition.onerror = (event) => {
          if (event.error === "not-allowed" || event.error === "service-not-allowed") {
            setError("Microphone permission was denied. Allow mic access in your browser to talk.");
          } else if (event.error !== "aborted") {
            setError("Voice input ran into an issue. You can still type your message.");
          }
          stopActiveVoiceCapture();
        };

        recognition.onend = () => {
          clearRecordingTimer();
          recognitionRef.current = null;
          setRecordingMode(null);
        };

        recognitionRef.current = recognition;
        recognition.start();
        return;
      } catch {
        stopActiveVoiceCapture();
      }
    }

    if (navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined") {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        audioChunksRef.current = [];
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;

        recordingSecondsRef.current = 0;
        setRecordingSeconds(0);
        setRecordingMode("audio");

        recordingTimerRef.current = setInterval(() => {
          recordingSecondsRef.current += 1;
          setRecordingSeconds(recordingSecondsRef.current);
        }, 1000);

        recorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        recorder.onstop = () => {
          const duration = Math.max(1, recordingSecondsRef.current);
          const blob = new Blob(audioChunksRef.current, {
            type: recorder.mimeType || "audio/webm",
          });
          audioChunksRef.current = [];
          releaseMediaStream();
          clearRecordingTimer();
          setRecordingMode(null);

          if (blob.size > 0) {
            const reader = new FileReader();
            reader.onload = () => {
              setVoiceNote({
                dataUrl: String(reader.result || ""),
                duration,
              });
            };
            reader.readAsDataURL(blob);
          }
        };

        recorder.start();
        return;
      } catch {
        releaseMediaStream();
        clearRecordingTimer();
        setRecordingMode(null);
        setError("Microphone access was blocked or unavailable in this browser.");
        return;
      }
    }

    setError("Voice input and audio recording are not supported in this browser.");
  }

  async function sendMessage(text, options = {}) {
    const { image = null, audio = null } = options;
    const trimmed = text.trim();
    if ((!trimmed && !image && !audio) || sending) return;

    if (recordingMode) {
      stopActiveVoiceCapture();
    }

    setError("");

    const apiTextParts = [];
    if (trimmed) apiTextParts.push(trimmed);
    if (image) apiTextParts.push(`[Shared an image: ${image.name} (${formatBytes(image.size)})]`);
    if (audio) apiTextParts.push(`[Voice message (${formatDuration(audio.duration)})]`);
    const apiMessage = apiTextParts.join(" ");

    const userMsg = {
      role: "user",
      content: trimmed,
      image,
      audio,
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setImageAttachment(null);
    setVoiceNote(null);
    setSending(true);

    try {
      const history = nextMessages
        .slice(0, -1)
        .map(({ role, content, image: msgImg, audio: msgAudio }) => ({
          role,
          content:
            content ||
            (msgImg ? `[Shared an image: ${msgImg.name}]` : msgAudio ? "[Voice message]" : ""),
        }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          message: apiMessage,
          history,
          source,
          demoHours,
          language,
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
    sendMessage(input, { image: imageAttachment, audio: voiceNote });
  }

  function handleSimulateMissedCall() {
    setSource("missed_call");
    setError("");
    setMessages([{ role: "assistant", content: MISSED_CALL_OPENER, needs_owner: false }]);
  }

  const canSend = Boolean(input.trim() || imageAttachment || voiceNote) && !sending;

  return (
    <main className={`page chat theme-${theme} corners-${corners}`}>
      <Link
        to="/dashboard"
        className="quick-action-btn"
        style={{
          position: "fixed",
          top: "14px",
          right: "14px",
          zIndex: 50,
          textDecoration: "none",
        }}
      >
        🛠️ Operator View
      </Link>
      <header>
        <div className="header-title">
          <h1>RiverRush Adventures</h1>
          <span className="concept">concept</span>
        </div>
        <div className="header-actions">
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

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          padding: "0.625rem 1rem",
          borderBottom: "1px solid var(--line)",
          background: "var(--surface, #f8fafc)",
          color: "var(--ink, inherit)",
          fontSize: "0.875rem",
        }}
      >
        <label htmlFor="chat-language" style={{ fontWeight: 600 }}>
          Language:
        </label>
        <select
          id="chat-language"
          value={language}
          onChange={(e) => {
            const nextLang = e.target.value;
            setLanguage(nextLang);
            const langConfig = LANGUAGES.find((l) => l.label === nextLang);
            if (messages.length === 1 && messages[0].role === "assistant" && langConfig) {
              setMessages([{ role: "assistant", content: langConfig.opener, needs_owner: false }]);
            }
          }}
          style={{
            padding: "0.25rem 0.5rem",
            borderRadius: "6px",
            border: "1px solid var(--line)",
            background: "var(--surface, #ffffff)",
            color: "var(--ink, #0f172a)",
            borderRadius: "0.375rem",
            border: "1px solid var(--line)",
            background: "#ffffff",
            font: "inherit",
          }}
        >
          {LANGUAGES.map((l) => (
            <option key={l.label} value={l.label}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      <ul className="messages" aria-label="Chat messages">
        {messages.map((msg, idx) => (
          <li
            key={idx}
            className={`bubble ${msg.role === "user" ? "user" : "assistant"}`}
          >
            <div className="bubble-sender">
              {msg.role === "user" ? "You" : "RiverRush Guide"}
            </div>
            {msg.image && (
              <div className="bubble-image-wrap">
                <img
                  src={msg.image.dataUrl}
                  alt={msg.image.name}
                  className="bubble-image"
                />
                <div className="bubble-image-meta">
                  {msg.image.name} · {formatBytes(msg.image.size)}
                </div>
              </div>
            )}
            {msg.audio && (
              <audio
                controls
                src={msg.audio.dataUrl}
                className="bubble-audio"
                aria-label="Recorded voice message"
              />
            )}
function renderRichMessage(text) {
  const parts = String(text || "").split(/(\[STICKER:[^\]]+\]|\*GIF:[^*]+\*)/gi);
  return parts.map((part, idx) => {
    if (/^\[STICKER:/i.test(part)) {
      const label = part.replace(/^\[STICKER:\s*/i, "").replace(/\]$/, "");
      return (
        <span
          key={idx}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
            margin: "2px 4px",
            padding: "3px 10px",
            borderRadius: "999px",
            background: "linear-gradient(135deg, #f59e0b, #ef4444)",
            color: "#ffffff",
            fontWeight: 700,
            fontSize: "0.8rem",
            boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
          }}
        >
          🏷️ {label}
        </span>
      );
    }
    if (/^\*GIF:/i.test(part)) {
      const label = part.replace(/^\*GIF:\s*/i, "").replace(/\*$/, "");
      return (
        <span
          key={idx}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "5px",
            margin: "2px 4px",
            padding: "4px 10px",
            borderRadius: "10px",
            background: "rgba(99, 102, 241, 0.22)",
            border: "1px solid rgba(129, 140, 248, 0.6)",
            fontWeight: 700,
            fontSize: "0.85rem",
          }}
        >
          <span style={{ fontSize: "0.7rem", padding: "1px 5px", borderRadius: "4px", background: "#6366f1", color: "#fff" }}>
            GIF
          </span>
          <span>{label}</span>
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

            {msg.content && <div>{renderRichMessage(msg.content)}</div>}
            {msg.needs_owner && (
              <div className="bubble-handoff">
                Handed off to owner
              </div>
            )}
          </li>
        ))}
        {sending && (
          <li className="bubble assistant is-typing">
            <div className="bubble-sender">RiverRush Guide</div>
            <div>Typing…</div>
          </li>
        )}
        <div ref={endRef} />
      </ul>

      <div className="chat-dock">
        <div className="quick-action-bar">
          <Link to="/mom-mode" className="quick-action-btn" style={{ textDecoration: "none" }}>
            💛 Mom Mode
          </Link>
          <span className="media-limit-hint">Photos up to 5 MB · Voice mic supported</span>
        </div>

        {imageAttachment && (
          <div className="attachment-bar" aria-label="Selected image">
            <img
              src={imageAttachment.dataUrl}
              alt={imageAttachment.name}
              className="attachment-thumb"
            />
            <div className="attachment-info">
              <span className="attachment-name">{imageAttachment.name}</span>
              <span className="attachment-meta">
                {formatBytes(imageAttachment.size)} · max 5 MB
              </span>
            </div>
            <button
              type="button"
              className="attachment-remove"
              onClick={() => setImageAttachment(null)}
            >
              Remove
            </button>
          </div>
        )}

        {voiceNote && (
          <div className="attachment-bar" aria-label="Recorded voice note">
            <audio controls src={voiceNote.dataUrl} className="bubble-audio" />
            <div className="attachment-info">
              <span className="attachment-name">Voice note</span>
              <span className="attachment-meta">{formatDuration(voiceNote.duration)}</span>
            </div>
            <button
              type="button"
              className="attachment-remove"
              onClick={() => setVoiceNote(null)}
            >
              Remove
            </button>
          </div>
        )}

        {recordingMode && (
          <div className="recording-bar" role="status" aria-live="polite">
            <span className="recording-dot" aria-hidden="true" />
            <span>
              {recordingMode === "speech"
                ? "Listening… speak into your mic"
                : "Recording audio…"}
            </span>
            <span className="recording-timer">{formatDuration(recordingSeconds)}</span>
            <button
              type="button"
              className="attachment-remove"
              onClick={stopActiveVoiceCapture}
            >
              Stop
            </button>
          </div>
        )}

        {error && (
          <p role="alert" className="error-banner">
            {error}
          </p>
        )}

        <form className="composer" onSubmit={handleSubmit}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="composer-file-input"
            aria-label="Upload image up to 5 MB"
            onChange={handleImageSelect}
            disabled={sending}
          />
          <button
            type="button"
            className="composer-tool-btn"
            title="Attach image (max 5 MB)"
            aria-label="Attach image (max 5 MB)"
            onClick={() => fileInputRef.current?.click()}
            disabled={sending}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <circle cx="8.5" cy="10.5" r="1.5" />
              <path d="M21 15l-5-5L5 19" />
            </svg>
          </button>

          <button
            type="button"
            className={`composer-tool-btn${recordingMode ? " is-recording" : ""}`}
            title={recordingMode ? "Stop voice input" : "Speak or record voice"}
            aria-label={recordingMode ? "Stop voice input" : "Speak or record voice"}
            aria-pressed={Boolean(recordingMode)}
            onClick={handleToggleMic}
            disabled={sending}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="9" y="2" width="6" height="11" rx="3" />
              <path d="M5 10a7 7 0 0 0 14 0" />
              <line x1="12" y1="17" x2="12" y2="21" />
              <line x1="8" y1="21" x2="16" y2="21" />
            </svg>
          </button>

          <input
            type="text"
            aria-label="Message"
            placeholder="Ask about rafting, trekking, or attach a photo…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sending}
          />
          <button type="submit" className="composer-send-btn" disabled={!canSend}>
            {sending ? "Sending..." : "Send"}
          </button>
        </form>
      </div>
    </main>
  );
}
