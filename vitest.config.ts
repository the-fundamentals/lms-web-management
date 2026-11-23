import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  oxc: {
    jsx: {
      runtime: "automatic",
    },
  },
  resolve: {
    alias: {
      "@": `${root}src`,
    },
  },
  test: {
    environment: "jsdom",
    // Reuse jsdom per worker instead of once per file (~3× faster on this suite).
    // Do not set isolate:false — shared DOM/module state flakes integration tests.
    pool: "vmThreads",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
  },
});
