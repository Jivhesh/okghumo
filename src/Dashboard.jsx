import React from "react";
import ThemeSwitcher from "./ThemeSwitcher";

export default function Dashboard() {
  return (
    <main className="page dashboard">
      <header>
        <div className="header-title">
          <h1>RiverRush · Saturday 8 pm</h1>
        </div>
        <ThemeSwitcher />
      </header>
      <section>
        <h2>Needs you</h2>
        <article>
          <h3>Rafting for nine</h3>
          <p>The group grew from six to nine. They asked to speak with you.</p>
        </article>
      </section>
      <section>
        <h2>Handled by assistant</h2>
        <article>
          <h3>Camping enquiry</h3>
          <p>The group asked which activities you offer. The assistant shared the list.</p>
        </article>
      </section>
    </main>
  );
}
