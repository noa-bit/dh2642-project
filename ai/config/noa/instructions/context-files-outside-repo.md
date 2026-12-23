---
name: context-files-outside-repo
description: Never save Claude context/instruction files (CLAUDE.md etc.) in the project repo; keep them in this memory folder
metadata:
  node_type: memory
  type: feedback
  originSessionId: f427a86d-530b-4bc0-ae3f-7012544dc4a4
  modified: 2026-12-08T14:40:01.746Z
---

Don't create CLAUDE.md, CLAUDE.local.md or any other Claude context or instruction file inside the working repository. Keep all of them in this memory folder (`~/.claude/projects/-Users-noa-Documents-KTH-dh2642-iprog-dh2642-project/memory/`).

**Why:** The user doesn't want Claude's context files in the group's repo.

**How to apply:** When asked to "remember" something or to write instructions for Claude in this project, save a memory here and add it to MEMORY.md, never a file in the repo. This also covers specs and plans from skills that default to a repo folder (e.g. the interview skill's `.plans/`). On 2026-12-08 the user chose to keep specs out of the repo, so they go to `../specs/` next to this memory folder. Related: [[ask-before-any-change]].
