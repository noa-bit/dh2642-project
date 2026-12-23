---
name: dh2642-file-suffix-rule
description: DH2642 course rule — every project file needs an -Model/-View/-Presenter/-Service/-Persistence suffix; other suffixes are penalized
metadata:
  node_type: memory
  type: project
  originSessionId: f427a86d-530b-4bc0-ae3f-7012544dc4a4
  modified: 2026-12-20T22:54:11.908Z
---

A course announcement (Remy) says every file in the project must end in one of the following suffixes; any other suffix (-Manager, -Utils, -Component, -Config…) costs grade points:
- **-Model:** holds data and talks to services; must not be aware of persistence.
- **-View:** writes HTML and handles native events.
- **-Presenter:** organizes views, handles events, splits the model; no HTML beyond divs.
- **-Service:** all API access.
- **-Persistence:** long-term storage; every other part of the code must be unaware of it.

The grading criteria (B/A) also require at least one user-visible third-party component; the router and promise resolvers don't count. For an A, all state side effects must go through MobX actions.

As of 2026-12-20 the group is cleaning up for final submission. A full audit was given in chat that day. Main gaps: file names (govSource, firestoreSource, utilities, parties, fanLayout, app.jsx…), presenters calling Firestore/API directly, dead demo files, and no third-party UI component.

**Why:** Wrong suffixes or mixed concerns lower the project grade.

**How to apply:** Check names and MVP placement whenever adding or moving code in this repo ([[dh2642-project-context]]).
