# AI disclosure: Noa

My area was persistence, API fetching and the Firestore cache. I used AI a lot: most of the code in `functions/`, `firestoreService.js` and `userPersistence.js` was first written by Claude, partly as drafts in the chat and partly directly in the files. I told it what needed to be implemented, and my idea of how it should be done. Then I used different skills to grill me on the implementation, making sure we are both on the same page. Then, I questioned the code, had it changed and decided what to keep.

## Tools and setup

I used **Claude Code** (Claude Opus 5.5, and 5.6 from 21 December) in the Claude desktop app and in VS Code.

My setup is in [`config/noa/`](config/noa/):

- **`instructions/`**: standing instructions that Claude read at the start of every session. The most important one is [`ask-before-any-change.md`](config/noa/instructions/ask-before-any-change.md): explain first, and don't change anything without a yes.
- **`settings.json`**: which model I used and its effort level.
- **`riksdagen-firestore-cache-spec.md`**: the plan for the cache. Claude wrote it after interviewing me about the requirements. We built less than it describes: there is no nightly sync and no backfill of old votings.

## What I used AI for

| Task | What Claude did | What I did |
|---|---|---|
| Firestore cache (`functions/`) | Wrote the spec and drafted the code, one file at a time | Came up with the cache, set the requirements, had drafts simplified, put the code in and deployed it |
| Reading from Firestore (`firestoreService.js`, the model) | Wrote the first version and changed the model to use it. Drafted the person list code | Decided what to move from the Riksdag API, and added the person list code myself |
| Saved user settings (`userPersistence.js`) | Drafted the file and connected it to the model | Decided which settings to save, and edited the draft |
| Clean-up before submission | Compared the repo with the grading criteria, removed dead code, updated imports | Chose what to fix and renamed the files |
| Learning | Explained Firestore transactions, `async` and `.then()`, MobX actions and Git | Asked when I didn't understand a line |
| Text | Wrote file descriptions for the README, suggested self-assessment answers, and drafted this disclosure from our chat history | Decided what to use |

I also discussed AI summaries of votings with Claude, but we dropped the idea before building it.

**Without AI:** the idea of caching the Riksdag's data in our own database, decisions about what to build and what to leave out, and running the deployments, commits and pull requests myself. I did ask Claude questions about the Firebase setup along the way.

## How I verified the output

- **Reading it first.** I went through drafts before using them and asked about lines that looked too rigorous or unnecessary.
- **Emulators.** Claude tested the cache and the saved settings in the Firebase emulators before they were deployed.
- **The real app.** I opened votings against the production database before merging the cache.
- **Builds and browser checks.** During the clean-up, Claude ran `vite build` and opened the pages to check for errors.

## What I learned

- It's an amazing tool for this type of development. It's able to have a really good scope of the repository and is nice to have when working in an abstracted team.
- It can be confidently wrong. You still have to watch and understand what it says and does, and catch it when it's off.