**ParlaView** (working title) is a tool to screen and review the Swedish government.
The website can show votings, with detailed results, allows for analysis of individual parties and representatives as well as 

We have so far implemented three (four) views: voting results, party, representative (and list of representatives, which is a conditional rendering of the representatives).
- Votings results: See how the representatives of the Swedish government voted in a single votings form a list.
- Party: Allows the user to see how many representatives a party has, their names (with links to their representations) and the result of the party’s action in the last three votings.
- Representative: Shows information about a single representative (name, party, constituency, and picture)
- List of Representatives: a conditional format for the representative view where it shows a list of all representatives if no specific politician is selected.

We still plan to allow filters for votings/representatives, show more information about the representatives, and allow for user-side persistence features.

**File structure:**

src:
- index.jsx: Entry point. Loads style.css, renders App with the MobX model into the root div, and exposes the model as window.myModel for debugging.

src/app:
- app.jsx: Root component. Shows the menu on every page and sets up the hash router with the routes / (home), /doc, /party, /party/:partyCode, /rep and /rep/:personId.

src/presenters:
- menuPresenter.jsx: Tracks which page is active by listening to changes in the URL hash, and gives MenuView the current path and a navigation callback.
- docPresenter.jsx: Passes the chosen voting document from the model to DocView (route /doc).
- mainPresenter.jsx: The home page. Places the votings sidebar next to the document summary, the member vote details and the seat map, and fetches the list of members when it loads.
- partyPresenter.jsx: Reads the party code from the URL (S by default) and fetches members and votes if they aren't loaded yet. It then works out the party's current members and its vote counts in the three most recent fetched votings, and passes them to PartyView.
- repPresenter.jsx: Reads the person ID from the URL. With an ID it fetches that member for RepView; without one it gives RepView the list of current members.
- sidebarVotingsCalendarPresenter.jsx: Connects the sidebar to the model: searching for voting documents and loading the one the user picks.
- votingsDocSummaryPresenter.jsx: Passes the chosen voting document to VotingsDocSummaryView.
- votingsMapPresenter.jsx: Passes the chosen voting document to VotingsMapView and forwards seat clicks to mainPresenter.

src/products:
- parliamentModel.js: The application model. Holds search parameters, promise states and fetched data (voting documents, votes, members, the chosen document and person), plus the methods that fetch from the Riksdag API and store the results.
- apiConfig.js: The base URL of the Riksdag open-data API, exported as PROXY_URL. Requests currently go straight to the API, not through a proxy.
- firebaseConfig.js: Firebase project settings and initializeApp. Nothing imports it yet, so the running app doesn't use Firebase.
- govSource.js: Fetch functions for the API's document list, single documents, vote list and person list. Each returns the parsed JSON and throws an error if the response isn't OK.
- mobxReactiveModel.js: Wraps the model from parliamentModel.js in a MobX observable so the views re-render when it changes.
- resolvePromise.js: Stores a promise and its result or error in a promise-state object, ignores results from outdated promises, and runs a callback when the data arrives.
- utilities.js: Contains parseHtmlToJson, which turns a voting document's HTML into an object with the heading, date, per-party results, and each member's seat and vote.

src/views:
- menuView.jsx: The top menu with Home, Reps and Party buttons and a placeholder logo. The current page's button is highlighted.
- openRepButton.jsx: A "Visa politiker" button that opens a member's page (/rep/:personId). Used in PartyView and RepView.
- docView.jsx: An early demo page at /#/doc that shows the chosen document's heading and the votes of two fixed members. It isn't linked from the menu.
- mainView.jsx: An older home view with a search button and a list of voting documents. mainPresenter imports it but no longer renders it, since the sidebar view took over that role.
- memberVoteView.jsx: Shows the name, seat and vote of the member in the selected seat, or a message if no document or seat has been chosen.
- partyView.jsx: The party page: buttons to switch party, the party's name and number of members, its vote counts in its three latest votings, and a list of its members.
- repView.jsx: Without an ID, a list of all current members sorted by surname. With an ID, one member's name, party, constituency and portrait.
- sidebarVotingsCalendarView.jsx: The sidebar: a "Search for votings" button and one button per voting document (publication date and ID) that loads it.
- votingsDocSummaryView.jsx: Shows the chosen voting document's heading, or "no chosen document".
- votingsMapView.jsx: A grid with one button per member, coloured by vote (green yes, red no, yellow abstained, grey absent). Clicking a button selects that seat.

Project root:
- .firebaserc: Sets iprog-project-389f7 as the default Firebase project.
- .gitignore: Keeps node_modules/, dist/, .firebase/ and .DS_Store out of Git.
- firebase.json: Firebase Hosting config. Serves the built dist/ folder and sends every path to index.html.
- index.html: The page Vite serves: an empty div with the id root and the script tag that loads src/index.jsx.
- package-lock.json: The exact versions of all installed npm packages, generated by npm.
- prompts.md: Ebba's log, in Swedish, of prompts to an AI assistant with short summaries of the answers, mostly about the menu and its styling.
- style.css: Global styles for the menu, the home page layout, the seat-map colours and the party page.
- vite.config.js: Vite config: the React plugin, a dev server on port 8080, and builds with source maps and no minification.