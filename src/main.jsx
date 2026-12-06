import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import Chat from "./Chat";
import Dashboard from "./Dashboard";
import MomMode from "./MomMode";
import { ThemeProvider } from "./ThemeSettings";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <ThemeProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/chat" replace />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/mom-mode" element={<MomMode />} />
      </Routes>
    </BrowserRouter>
  </ThemeProvider>
);
