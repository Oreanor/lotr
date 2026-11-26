import fs from "node:fs";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const publicDir = fileURLToPath(new URL("./public", import.meta.url));
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// The code refers to files in public/ by absolute paths ("/map.jpg", `/locations/${id}`).
// When the site is served from a sub-path (deploy: base "/lotr/"), prefix those literals
// with the base at build time. With the default base "/" (dev, Tauri) nothing changes.
function publicBase(): Plugin {
  let base = "/";
  let pattern: RegExp | null = null;
  return {
    name: "public-base",
    enforce: "pre",
    configResolved(config) {
      base = config.base;
      const names = fs.readdirSync(publicDir).map(escape);
      if (base !== "/" && names.length) {
        pattern = new RegExp(`(["'\`])/(${names.join("|")})(?=["'\`/])`, "g");
      }
    },
    transform(code, id) {
      if (!pattern || !/\/src\/.*\.(ts|tsx)$/.test(id.split("?")[0].replace(/\\/g, "/"))) return null;
      const out = code.replace(pattern, (_, q: string, name: string) => `${q}${base}${name}`);
      return out === code ? null : { code: out, map: null };
    },
  };
}

// "@" resolves to the src/ directory, matching the import style
// (e.g. "@/components/...", "@/game/...").
export default defineConfig({
  plugins: [publicBase(), react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  // Fixed port so `tauri dev` (devUrl http://localhost:5173) always connects.
  server: {
    port: 5173,
    strictPort: true,
  },
});
