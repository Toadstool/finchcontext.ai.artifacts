// promptfoo prompt builder. Loads a skill markdown file and frames it as the
// instruction, then appends the caller's source data. `vars.skillPath` is
// relative to the repo root; `vars.input` is the user payload to convert.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("../../", import.meta.url).pathname;

export default function buildPrompt({ vars }) {
  const skill = readFileSync(join(ROOT, vars.skillPath), "utf8");
  return [
    {
      role: "system",
      content:
        "You are executing the skill below. Follow its rules exactly and " +
        "return ONLY the final output artifact (the file content), with no " +
        "commentary, no markdown fences.\n\n" +
        skill,
    },
    { role: "user", content: `Here is my source data:\n\n${vars.input}` },
  ];
}
