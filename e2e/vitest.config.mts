import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Separate from `npm test`: this one needs a running stack and Google Chrome (see README.md).
export default defineConfig({
  test: {
    root: fileURLToPath(new URL("..", import.meta.url)),
    environment: "node",
    include: ["e2e/**/*.spec.ts"],
    // The steps build on each other.
    bail: 1,
    testTimeout: 240_000,
    hookTimeout: 60_000,
  },
});
