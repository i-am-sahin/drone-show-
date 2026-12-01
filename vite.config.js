import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Relative base ensures clean static hosting on GitHub Pages, Vercel, or Netlify
  base: "./",
});
