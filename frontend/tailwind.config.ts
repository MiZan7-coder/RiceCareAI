import type { Config } from "tailwindcss";
export default { content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { forest: "#174D2B", leaf: "#2E8B57", fresh: "#65A765", mint: "#F0F7EF", ink: "#26332B" },
    fontFamily: { sans: ["Inter", "'Noto Sans Bengali'", "system-ui", "sans-serif"] } } }, plugins: [] } satisfies Config;
