**ParlaView** is a tool to explore how the Swedish parliament votes.
The website shows votings with detailed results, and lets the user look closer at individual parties and members of parliament. The data comes from the Riksdag's open API.

The website has four main parts:
- Votings (home page): Shows how every member voted in one voting, as a seat map. The user can switch date, question and proposal point, filter by party, constituency or vote, and like or dislike the voting.
- Party: Shows a party's latest votings and its members, who can be searched and sorted. There is also a page for all parties together.
- Member: Opens on top of the current page when the user clicks a seat or a member card. Shows the member's picture, party, constituency, assignments and how they have voted during the term.
- Account: The user can log in with email or Google. Logged-in users can like and dislike votings, see a list of their votes, and get their filters and last viewed voting back on their next visit.

The user can also search for votings from the menu on every page.

**File structure:**

src:
- index.jsx: Entry point. Loads style.css, renders App with the MobX model into the root div, keeps the model's login status updated, connects the saved user settings and starts the first fetch.

src/presenters:
- appPresenter.jsx: Root component. Sets up the hash router with the routes / (home), /party, /party/:partyCode and /login, and shows the menu and the member window on every page.
- authPresenter.jsx: The account page (route /login). Handles registration, email and Google login, logout and error messages, and fetches the votings the user has liked and disliked.
- loadingPresenter.jsx: Shows the loading page until the list of votings has been fetched, then the page itself.
- mainPresenter.jsx: The home page. Places the date, filters and seat map next to the card with the voting's summary and like buttons.
- menuPresenter.jsx: Gives MenuView the current path, the login status and navigation callbacks, and places the search field in the menu.
- partyPresenter.jsx: Reads the party code from the URL (all parties by default) and fetches members and votes if they aren't loaded yet. It then works out the party's members, substitutes and four latest votings, handles search and sorting, and passes it all to PartyView.
- repPresenter.jsx: Reads the member's ID from ?rep= in the URL and opens RepView on top of the current page. Works out the member's age, role, assignments, time in parliament and votes during the term.
- searchPresenter.jsx: The search field in the menu: opens and closes it, searches for votings and opens the one the user picks.
- timelinePresenter.jsx: Connects the date header, month calendar and filters above the seat map to the model.
- userLikePresenter.jsx: Counts the likes and dislikes for the chosen voting and saves the user's own vote. Asks logged-out users to log in.
- votingsDocSummaryPresenter.jsx: Splits the chosen voting's title into parts, writes its description and counts the votes for VotingsDocSummaryView.
- votingsMapPresenter.jsx: Sorts the members by constituency or party for the seat map, adds their pictures and party colours, and opens a member when their seat is clicked.

src/products:
- parliamentModel.js: The application model. Holds search parameters, promise states, fetched data (votings, votes, members, likes), the chosen date and voting, and the seat map's filters, plus the methods that fetch and change them.
- mobxReactiveModel.js: Wraps the model from parliamentModel.js in a MobX observable so the views re-render when it changes.
- authModel.js: Functions for registering, logging in with email or Google, and logging out with Firebase Authentication. New email accounts must be verified before they can log in.
- firebaseService.js: Firebase project settings. Starts Firebase and exports the app, authentication and database.
- firestoreService.js: Reads votings and the list of members from our Firestore cache, and asks the cloud function getRecord for anything that is missing or too old. Also reads and saves likes.
- govSourceService.js: Fetch functions for the Riksdag API: document list, single documents, votes and members. Tries again if the connection fails.
- partiesModel.js: The eight parties with name, colours, logo, website and description, plus functions for finding a party and its leaders.
- resolvePromiseModel.js: Stores a promise and its result or error in a promise-state object, ignores results from outdated promises, and runs a callback when the data arrives.
- userPersistence.js: Saves the user's filters, chosen date, voting and seat, and latest party in Firestore when they change, and restores them at login. The latest party is also saved in the browser.
- utilitiesModel.js: Helper functions: parsing a voting document's HTML, counting votes, sorting constituencies, finding the current parliamentary term and making links to riksdagen.se.

src/views:
- authView.jsx: The login and registration form. When logged in, it shows two lists with the user's liked and disliked votings instead.
- backButtonView.jsx: The button on the home page that leads back to the party page, shown when the user came from there.
- docSearchBarView.jsx: The search field in the menu. Only the magnifying glass is visible until it is opened.
- docSearchBarResultView.jsx: The list of search results, or a link to riksdagen.se if nothing was found.
- fanLayoutView.js: Calculates where each seat goes in the fan-shaped seat map, with or without a separate section for each party.
- loadingView.jsx: The loading page with the animated logo, and a smaller version for parts of a page. Shows a "Försök igen" button if the first fetch fails.
- menuView.jsx: The top menu with Hem, Parti, the search field, the logo and the login button. The current page's button is highlighted.
- monthCalendarView.jsx: The month calendar, built with DayPicker from react-day-picker. Only dates with votings can be chosen.
- partyAreasView.jsx: The coloured areas behind the seats when the seat map is grouped by party.
- partyView.jsx: The party page: logos to switch party, information about the party, its latest votings, and cards for its leaders, members and substitutes.
- portraitFallbackView.js: Tries to load a member's picture again if it fails, then a backup picture, and finally shows "Ingen bild".
- repView.jsx: The member window: picture, party, constituency, assignments, personal information and a bar showing how the member has voted.
- timelineView.jsx: The date above the seat map, with arrows to the previous and next date with votings. Clicking the date opens the calendar.
- userLikeView.jsx: The like and dislike arrows with the score between them, and the box that asks the user to log in.
- votingSelectorView.jsx: The menus for question, proposal point, party, constituency and vote, the button for grouping by party, and the chosen filters.
- votingsDocSummaryView.jsx: The card with the chosen voting's title, description, link to riksdagen.se and number of votes.
- votingsMapView.jsx: The seat map with one button per member, coloured by vote (green yes, red no, yellow abstained, grey absent). Hovering shows who sits there, and clicking opens the member.

functions (Firebase Cloud Functions, the cache for the Riksdag API):
- index.js: The cloud function getRecord, which the website calls when a voting or the list of members isn't in Firestore or is too old.
- firestoreAdminService.js: Starts the Firebase Admin SDK and exports the database.
- package.json, package-lock.json: The functions' own dependencies and their exact versions.

functions/cache:
- cacheService.js: Returns a record from Firestore if it is ready. Otherwise it fetches and saves it, and makes sure that two users don't fetch the same record at the same time.
- cacheRegistryService.js: The list of record types that can be cached: votings and personList.

functions/cache/types:
- votingsService.js: How a voting is fetched, checked and reshaped before it is saved. Votings don't change, so they never expire.
- personListService.js: The same for the list of members, which is fetched again after 24 hours.

functions/riksdagen:
- riksdagenService.js: The cloud function's fetch functions for the Riksdag API.

styles (one file per part of the website, imported by style.css):
- base.css: Colours, sizes, buttons and the page frame.
- menu.css, search.css: The menu, and its search field and results.
- home.css, votingMap.css: The home page's date, filters, calendar and card, and the seat map.
- party.css, repOverlay.css: The party page and the member window.
- auth.css, loading.css: The account page and the loading animations.

public:
- logo.svg: The ParlaView logo.
- loading.gif: The animated logo shown while loading.
- logos: The parties' round logos, with square versions in logos/square.

ai:
- README.md: How we used AI in the project. The rest of the folder contains prompts, settings and a personal disclosure.

Project root:
- .firebaserc: Sets iprog-project-389f7 as the default Firebase project.
- .gitignore: Keeps node_modules/, dist/, .firebase/, .DS_Store and local secrets for the functions out of Git.
- firebase.json: Firebase config for hosting, Firestore, functions and the local emulators. Hosting serves the built dist/ folder and sends every path to index.html.
- firestore.indexes.json: Firestore indexes. Empty, since we don't need any extra ones.
- firestore.rules: Who can read and write in Firestore. Everyone can read votings, likes and the list of members, but users can only change their own likes and settings.
- index.html: The page Vite serves: an empty div with the id root and the script tag that loads src/index.jsx.
- package-lock.json: The exact versions of all installed npm packages, generated by npm.
- package.json: The npm scripts and the project's dependencies.
- style.css: Imports the files in styles/ in the right order.
- vite.config.js: Vite config: the React plugin, a dev server on port 8080, and builds with source maps and no minification.
