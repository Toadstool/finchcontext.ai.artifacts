# Layer 3 — LLM behavioural evals (promptfoo)

Tests whether a model *running* a skill produces a valid filing — the real
function of a skill. See the top-level [`TESTING.md`](../../TESTING.md) for how
this fits the three-layer strategy.

## Run

```bash
export ANTHROPIC_API_KEY=...        # required
# export OPENAI_API_KEY=...         # only if you enable the chatgpt provider
npm run test:evals                  # = promptfoo eval -c tests/evals/promptfooconfig.yaml
npx promptfoo@latest view           # open the results UI
```

## Files

- `build-prompt.mjs` — turns a skill `.md` into a system prompt and appends the
  caller's source data (`vars.skillPath`, `vars.input`).
- `promptfooconfig.yaml` — providers, the test matrix, and assertions. The
  shipped example (UK MTD VAT) reuses the Layer 2 JSON Schema
  (`../examples/schemas/uk/mtd-vat-return.schema.json`) plus a `javascript`
  assertion for the box-arithmetic invariants.

## Adding a skill

Add a `tests:` entry pointing `skillPath` at the skill and giving realistic
`input`, then assert with `is-json` + the matching schema (reuse Layer 2) and/or
`javascript`/`python` for cross-field rules. Prefer `temperature: 0` for
repeatability.
