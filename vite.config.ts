import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function listenPort(fallback: number): number {
  const raw = process.env.PORT;
  if (raw === undefined || raw === "") return fallback;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) return fallback;
  return parsed;
}

const pagesBase = process.env.VITE_BASE?.trim();

export default defineConfig({
  base: pagesBase && pagesBase.length > 0 ? pagesBase : "/",
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: "0.0.0.0",
    port: listenPort(4173),
    strictPort: true,
  },
});
