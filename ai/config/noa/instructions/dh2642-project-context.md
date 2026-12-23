---
name: dh2642-project-context
description: "What this repo is (KTH DH2642 group project, Swedish parliament site) and its AI-help log convention"
metadata:
  node_type: memory
  type: project
  originSessionId: f427a86d-530b-4bc0-ae3f-7012544dc4a4
  modified: 2026-12-08T22:28:52.405Z
---

This is a student group project for DH2642 Interaction Programming at KTH. It's a website about the Swedish parliament, built with React, MobX, Firebase and Vite, using data from data.riksdagen.se.

The group kept a log of AI help in `notes/ai-help.md`, with the date, the author, the prompt and the answer. That file (plus `prompts.md` and `notes/api_notes.md`) was deleted in commit 4fe7908 "Removed old files" on branch `repo-cleanup` (seen 2026-12-08). Where AI help is logged now is unknown; asked the user, check for an answer before reminding them to log anything. Don't write log entries yourself unless asked.

**Why:** It's a course project, and the group documents its AI use.

**How to apply:** Frame help as explanation ([[ask-before-any-change]]), and point to the AI log when Claude's output ends up in the code.
