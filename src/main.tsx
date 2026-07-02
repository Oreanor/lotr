import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "@/App";
import "./i18n";
// Self-hosted casual face for the speech bubbles (Latin). Bundled so every
// platform matches, instead of Android falling through to an ornate cursive.
import "@fontsource/comic-neue/400.css";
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
