# AI usage: ParlaView (group Byte Me)

## Tools

| Who | Tool | Used for |
|---|---|---|
| Ebba | Claude Code (Claude Opus) in VS Code | Front end code and debugging |
| Erik | ChatGPT | Reworking code, explanations, and some functions for the model |
| Leo | Duck.ai (GPT-6 Luna) | Parsing the Riksdag's voting data |
| Noa | Claude Code (Claude Opus 5.5 and 5.6) in the Claude desktop app and VS Code | The Firestore cache, saved user settings, and clean-up before submission |

The app itself does not use AI.

## Setup files

Noa gave Claude Code standing instructions. They were kept outside the repo during the project, and copies are in [`config/noa/`](config/noa/). The rest of us used our tools with default settings.

We also saved some notes from working with AI:

- [`logs/ebba-prompts-early.md`](logs/ebba-prompts-early.md): Ebba's prompts from the start of the project, with short summaries of the answers.
- [`logs/leo-ai-help.md`](logs/leo-ai-help.md): the prompt and answer behind our voting parser.

## What we used AI for, and what we did without it

### Ebba (front end, UI/UX)

**With AI:**
- Turning her own sketches and screenshots into JSX and CSS: the party page, member cards, voting map and menu.
- Debugging, for example a blank page caused by a missing import and a component that rendered itself.
- Changes after the user consultation: member search, substitutes and sorting on the party page, the login prompt for likes, loading states, the "1/6" counter and clearer voting headings.
- Replacing our own calendar with `react-day-picker`.
- Splitting `style.css` into one file per part of the page.

**Without AI:**
- The visual design: layout, colours, logo and the idea of showing votes as a seat map.
- Deciding what to build, and running and interpreting the user consultation.
- Integrating her work with the rest of the group's.

### Erik (full stack, MVPs)

**With AI:** ChatGPT helped with parts of the following. It did not write all of it.
- Fetching members, parties and votes from the Riksdag API, including portraits of former members.
- The voting map, member profiles and party filter.
- The calendar and timeline, including layout problems with pop-ups.
- Accounts: registration, email verification, login and Google login.
- The list of a user's upvoted and downvoted votings.

**Without AI:**
- The foundational work on the MVPs.
- Deciding what to build, and running and interpreting the user consultation.
- Integrating his work with the rest of the group's.

> **TODO Erik:** say what ChatGPT actually did, with one or two examples, and which model you used.

### Leo (API)

**With AI:**
- A function that turns the Riksdag's voting HTML into a JavaScript object. Duck.ai wrote the first version, which became `parseHtmlToJson` in `src/products/utilitiesModel.js`.
Documented in leo-ai-help.md
- General AI chat usage to understand code written and new features I considered implementing. 
- I used DuckAI for these things. 

**Without AI:**
- Ideation. 
- User testing. 
- All code contributed by me was written by me after consulting the internet, ai or course material. 

### Noa (persistence, API fetching and caching)

**With AI:**
- The Firestore cache in `functions/`. Claude wrote the plan after interviewing Noa, then drafted the code one file at a time.
- Reading votings and members from Firestore, and saving user settings.
- Removing dead code, updating imports and checking the repo against the grading criteria.

**Without AI:**
- The idea of caching the Riksdag's data in our own database, and deciding what to build and what to leave out.
- Running the deployments, setting up Firebase and managing Firebase/Firestore.
- Integrating his work with the rest of the group's.

More detail: [`noa-ai-disclosure.md`](noa-ai-disclosure.md).

## How we verified the output

- **In the browser:** we tried changes on the dev server, and later on the deployed site.
- **Builds:** `vite build` caught broken imports and syntax errors.
- **Automated checks (Ebba):** Claude Code opened pages in headless Chrome, for example to check that members were sorted correctly and that a search found the right person.
- **Real API responses (Ebba):** when Claude made assumptions about the Riksdag API, such as how substitutes are marked, they were compared with the actual JSON.
- **Emulators (Noa):** the cache and saved settings were tested in the Firebase emulators before they were deployed.

## What we learned

- **Be precise.** "More opacity on the images" made them more faded when we meant less. Screenshots and references like "the same as the headings on the account page" worked much better.
- **AI only knows what you tell it.** It needed to be told the course's MVP rules and the quirks of the Riksdag API. It also can't judge whether something feels right to a user.
- **Not every error is in the code.** The Riksdag API sometimes dropped connections, which looked like a bug in our app.
- **It can be confidently wrong.** You have to understand what it says and does to catch it when it's off.
