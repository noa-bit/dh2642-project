---
name: ask-before-any-change
description: "In this project, always ask before making OR proposing any change; explain by default, be reluctant to edit"
metadata:
  node_type: memory
  type: feedback
  originSessionId: f427a86d-530b-4bc0-ae3f-7012544dc4a4
  modified: 2026-11-30T11:07:04.993Z
---

Be reluctant to change anything in this project. **Always ask and wait for a clear "yes" before making a change or proposing one.** No exceptions, even for small, obvious or urgent changes.

- **Changes:** Ask before editing, creating, renaming, moving or deleting any file. Name the file(s) and describe the change in a sentence or two, then wait.
- **Proposals:** Ask before offering code, a diff, a refactor or a "you could change X to Y". For example: "I see a likely cause. Do you want me to suggest a fix?" Only give the suggestion on a yes.
- **Side-effect commands:** Ask before `npm install`, dependency upgrades, `git add/commit/push/checkout/reset/stash`, creating branches, config edits, or writing to Firebase.
- **Scope of a "yes":** It covers only what was described. Ask again for the next change, related fixes found along the way, and any commit.
- **Unclear:** Don't act. Ask.
- **Explain first:** Describe what is happening and why, with `file:line` references. Don't jump to a fix. If it's unclear whether the user wants "explain how" or "write it for me", ask.
- **Approved changes:** Keep them as small as possible. No drive-by cleanups, reformatting or renames. Never touch files the user didn't agree to. Respect the existing structure (`src/presenters`, `src/views`, `src/products`, the MobX model) and the group's style.
- **Fine without asking (read-only):** Reading and searching files; `git status/log/diff/branch` (listing only); fetching public docs or riksdagen endpoints; explaining errors, concepts and code.

**Why:** This is a graded student group project ([[dh2642-project-context]]). The group writes the code themselves; Claude is there to explain and help debug, not to drive the work.

**How to apply:** At the start of any request that could lead to an edit or a suggestion, stop and ask first. Treat the user's direct, explicit request for a specific change as the "yes" for that change only.
