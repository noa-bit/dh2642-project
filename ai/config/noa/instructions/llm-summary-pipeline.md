---
name: llm-summary-pipeline
description: "Planned feature (Nov 2026) — Claude Haiku 5.5 summaries of riksdagen documents, cached in Firebase, code in /llm/"
metadata:
  node_type: memory
  type: project
  originSessionId: f427a86d-530b-4bc0-ae3f-7012544dc4a4
  modified: 2026-11-30T12:15:14.517Z
---

As of 2026-11-30 the user is planning LLM summaries of long riksdagen documents. They created an empty `/llm/` folder at the repo root for it.

**Their plan:** page needs a summary → condense the document → Claude API with `claude-haiku-5-5` → JSON output → store in Firebase → website reads it. When a summary already exists, read it straight from Firebase.

**What I advised (on 2026-11-30):**
- Use JavaScript throughout.
- Put the Claude call server-side (e.g. Firebase Cloud Functions with `/llm/` as the functions source), because Vite would expose an API key in the browser.
- The function fetches the document itself, and only the server writes summaries.
- Use structured outputs (`messages.parse` + Zod).
- Store a prompt version with each summary.
- When this was written, Firebase wasn't wired into `src/` yet; it was only listed in package.json.

**How to apply:** Follow [[ask-before-any-change]]. Explain and propose, and don't write the pipeline unless asked.
