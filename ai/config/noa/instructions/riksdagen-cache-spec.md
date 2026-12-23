---
name: riksdagen-cache-spec
description: "Spec (Dec 2026) for a Firestore cache of the riksdagen API — votings first, generic type-registry engine; lives outside the repo in specs/"
metadata:
  node_type: memory
  type: project
  originSessionId: f427a86d-530b-4bc0-ae3f-7012544dc4a4
  modified: 2026-12-08T14:39:56.659Z
---

On 2026-12-08 the user and I wrote a spec through an interview. It lives at `~/.claude/projects/-Users-noa-Documents-KTH-dh2642-iprog-dh2642-project/specs/riksdagen-firestore-cache-spec.md`. The user asked to keep specs outside the repo (see [[context-files-outside-repo]]).

**Key decisions:**
- A generic type-registry engine in `functions/`; phase 1 registers `votings` only.
- `votings/{votering_id}` with a `members/{intressent_id}` subcollection.
- Data comes from voteringlista and the vote document, reshaped only.
- Backfill covers 2022/23 onwards; older votings are out of scope.
- Only functions write; the browser reads Firestore first.
- A drop-in `firestoreSource.js` on the client; views get updated to the new shape.
- Firebase emulators for development.
- Member voting history per member is a core requirement.

**How to apply:** Read the spec before working on data fetching, the cache or the LLM pipeline ([[llm-summary-pipeline]]). Its open-questions section lists what's still undecided. Follow [[ask-before-any-change]].
