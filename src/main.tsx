import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "@/App";
import "./i18n";
// Self-hosted casual face for the speech bubbles (Latin). Bundled so every
// platform matches, instead of Android falling through to an ornate cursive.
import "@fontsource/comic-neue/400.css";
// Vollkorn — an open serif with old-style figures (digits that dip below the
// baseline) and Cyrillic. Leads the serif stack so both translations get that
// look on every platform, not just where Georgia happens to be installed. Only
// the subsets the game uses (Latin + Latin-ext for accented names + Cyrillic).
import "@fontsource/vollkorn/latin-400.css";
import "@fontsource/vollkorn/latin-700.css";
import "@fontsource/vollkorn/latin-ext-400.css";
import "@fontsource/vollkorn/latin-ext-700.css";
import "@fontsource/vollkorn/cyrillic-400.css";
import "@fontsource/vollkorn/cyrillic-700.css";
import "./index.css";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error('Root element "#root" not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
