import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const shared: Record<string, string> = {
  react: "react",
  "react/jsx-runtime": "jsx-runtime",
  "react-dom": "react-dom",
  "react-dom/client": "react-dom-client",
  "react-router-dom": "router",
  sonner: "sonner",
  "@acahti/host/session": "session",
  "@acahti/host/i18n": "i18n",
  "@acahti/host/sidebar": "sidebar",
  "@acahti/host/cache": "cache",
  "@acahti/host/tokens": "tokens",
  "@acahti/host/people": "people",
  "@acahti/host/track": "track",
  "@acahti/host/items": "items",
  "@acahti/host/approvals": "approvals",
  "@acahti/host/shell": "shell",
  "@acahti/host/events": "events",
  "@acahti/host/aidy": "aidy",
};

export default defineConfig({
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  plugins: [
    {
      name: "acahti-host",
      enforce: "pre",
      resolveId(source) {
        if (source.startsWith("/_plugin-sdk/")) return { id: source, external: true };
        const name = shared[source];
        return name ? `\0acahti-host/${name}` : null;
      },
      load(id) {
        if (!id.startsWith("\0acahti-host/")) return null;
        const name = id.slice("\0acahti-host/".length);
        return (
          `export * from "/_plugin-sdk/${name}.js";` +
          (name === "react" ? `export { default } from "/_plugin-sdk/react.js";` : "")
        );
      },
    },
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: [
      { find: "@/components/ui/sidebar", replacement: "@acahti/host/sidebar" },
      { find: "@", replacement: path.resolve(import.meta.dirname, "src") },
    ],
  },
  build: {
    lib: {
      entry: "src/plugin.tsx",
      formats: ["es"],
      fileName: () => "plugin.js",
      cssFileName: "plugin",
    },
    rollupOptions: {
      output: {
        codeSplitting: false,
      },
    },
    outDir: "../src/mothowl/plugin_assets",
    emptyOutDir: false,
  },
});
