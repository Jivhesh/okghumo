import React from "react";
import ThemeSwitcher from "./ThemeSwitcher";

export default function Chat() {
  return (
    <main className="page chat">
      <header>
        <div className="header-title">
          <h1>RiverRush Adventures</h1>
          <span className="concept">concept</span>
        </div>
        <ThemeSwitcher />
      </header>
      <details>
        <summary>Demo tools</summary>
        <div className="demo-placeholder" />
      </details>
      <ul className="messages" aria-label="Chat messages">
        <li className="bubble">
          Welcome to RiverRush! Which adventure are you interested in?
        </li>
      </ul>
      <div className="composer">
        <input type="text" aria-label="Message" placeholder="Type a message" />
        <button type="button">Send</button>
      </div>
    </main>
  );
}
