import { defineConfig } from "vitest/config";

// Layer 1 (structural) only. The Layer 2 example-validation suite is Python
// (pytest) and the Layer 3 evals are promptfoo — both run as separate jobs.
export default defineConfig({
  test: {
    include: ["tests/**/*.test.mjs"],
    exclude: ["node_modules/**", "dist/**", "tests/examples/**", "tests/evals/**"],
    environment: "node",
    // Build the static site once, before any test runs (see global-setup.mjs).
    globalSetup: ["tests/lib/global-setup.mjs"],
  },
});
