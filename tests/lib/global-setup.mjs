// Vitest globalSetup — runs ONCE before any test file, in the main process.
// We build the static site up front so the structural suite asserts against a
// single, already-generated dist/ (build is a prerequisite, not something a
// test triggers). A build failure here aborts the run before any test, which
// is exactly the "build first" signal we want.
import { execFileSync } from "node:child_process";
import { ROOT } from "./skills.mjs";

export default function setup() {
  // build.mjs writes to a hard-coded "dist" relative to its CWD; run it from
  // the repo root so it produces ROOT/dist (gitignored).
  execFileSync("node", ["build.mjs"], { cwd: ROOT, stdio: "inherit" });
}
