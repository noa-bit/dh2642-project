# AI usage – ParlaView (group Byte Me)

This folder documents how we used AI tools in the project.

## Files in this folder

| File | What it is |
|---|---|
| `logs/ebba-prompts-early.md` | Ebba's first prompt log (prompts and short summaries of the answers), from the start of the project. It was in the repo root as `prompts.md` and is restored here from git history. |
| `logs/leo-ai-help.md` | Leo's notes on a prompt and answer used for parsing Riksdagen's voting HTML. It was in `notes/ai-help.md`. |
| `logs/noa-llm-plan.md` | Noa's plan for an LLM feature (AI summaries of votings via the Claude API). It was in `functions/llm/llm.md`. The feature was dropped and its code was removed. |

We did not use any project-level AI configuration such as `CLAUDE.md`, `.claude/settings.json`, custom agents or rules files. The tools ran with their default settings, so there are no config files to commit.

## What AI tooling we used

- **Claude Code** (Anthropic, Claude Opus models), run in the VS Code extension. Ebba used it as a coding assistant for front end work. It read and edited files in the repo, ran `vite build`, and tested pages in headless Chrome.
- **Duck.ai** (GPT model). Leo used it for help with data parsing (see `logs/leo-ai-help.md`).
- **Claude API** (Haiku). This was only planned, not used: it would have generated voting summaries inside the app (see `logs/noa-llm-plan.md`). The app does not call any AI at runtime.
- **ChatGPT**. Erik used this for to rework code, ask for explanations, and generate some functions for the model

<!-- TODO Erik / Noa / Leo: add any other tools you used (ChatGPT, Copilot, etc.). -->

## What we used AI for, and what we did without it

### Ebba (front end, UI/UX)

**Done with AI help:**
- Turning her own design sketches and screenshots into CSS and JSX: the party page layout, member cards, the voting map styling and the menu.
- Debugging, for example a blank page caused by a missing import and a component rendering itself, `style.css` not being loaded, and API edge cases such as the speaker showing "[object Object]".
- Features after the user consultation:
  - member search, substitutes and sorting on the party page
  - a login prompt for likes
  - loading states when switching between votings
  - the "1/6" counters
  - clearer voting headings
- Replacing our own calendar with the external component `react-day-picker`.
- Splitting the large `style.css` into one file per part of the page (`styles/`).

**Done without AI:**
- The visual design itself: layout, colours, logo and the idea of the seat-fan map.
- Deciding which features to build and how the app should behave.
- The user consultation and its interpretation.
- Integration decisions with the rest of the group, and all commits and merges.

### Erik (fullstack, MVPs)

**Done with AI help:** (not only done through AI)
- The Riksdag API: Retrieved information about members of parliament, political parties, constituencies, assignments, and votes.
- Parliamentary Images: Connected profile pictures to members of parliament and investigated how to retrieve images of former members.
- Voting Maps: Visualized how members vote and enabled users to click on a member to open their profile.
- Member Profiles: Displayed information about current and former members, including party affiliation and political assignments.
- Party Filtering: Filtered members by political party and ensured that only active members appear in the party view.
- Calendar and Timeline: Developed the calendar functionality and solved layout issues involving pop-up windows and CSS.
- Firebase and User Accounts: Implemented account registration, email verification, login, Google authentication, and logout.
- Saved Votes: Added functionality for users to save and view their upvoted and downvoted parliamentary votes.
- Technology and Debugging: Worked with React, MobX, React Router, Vite, and the installation of external packages.

**Done without AI:**
- All foundational work on MVPs
- Deciding which features to build and how the app should behave.
- The user consultation and its interpretation.
- Integration decisions with the rest of the group, and all commits and merges.


<!-- TODO Erik, Leo, Noa: describe your own use, e.g. model/API code, Firebase cache, auth, persistence. -->

## How we verified the AI output

- **Running the app:** every change was tested by hand in the browser on the dev server (and later on the deployed Firebase site) before it was committed.
- **Builds:** `npx vite build` was run after changes to catch import and syntax errors.
- **Automated browser checks:** Claude Code used headless Chrome to take screenshots and read the DOM. Examples are confirming that the sort order on the party page starts with the right member, that a search returns the expected person, and that the calendar moves between months.
- **Checking against the API:** when the AI made assumptions about the Riksdagen API, for example the speaker's role data or how substitutes are marked, we compared them with the real JSON responses.
- **Checking against the course rules:** we checked the code against the course's architecture rules (MVP, with views that only take props and callbacks). One early AI suggestion would have put a presenter inside a view, and we did not follow it.
- **Review:** we read the diff ourselves before committing. Group members' code was merged through pull requests on GitHub.

## What we learned about working with AI

- **Precise instructions work best.** Vague wording got misread. For example, "more opacity on the images" first made the images more faded when we meant less faded. Screenshots and concrete references ("like the headings on the account page") gave much better results.
- **Small steps are easier to check.** One change at a time, tested in the browser, was easier to verify and roll back than large batches.
- **The AI does not know the context unless you give it.** This includes the course rules (MVP, no logic in views) and the API's quirks. It also cannot see the app the way a user does, so a human still has to judge whether something looks and feels right.
- **External problems can look like code bugs.** The Riksdagen API sometimes reset connections, which looked like a bug in our code. Knowing that saved time.
- **You stay responsible for the code.** We still had to understand what was committed, especially when integrating with teammates' code, and keeping commits manual helped with that.
- **AI speeds up the boring parts but not the decisions.** CSS tweaks, refactoring and boilerplate went fast. Design and user experience decisions were still ours.
