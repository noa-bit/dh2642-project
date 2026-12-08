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
	app:
		App.jsx:
	presenters:
		MenuPresenter.jsx
		docPresenter.jsx
		mainPresenter.jsx
		partyPresenter.jsx
		repPresenter.jsx
		sidebarVotingsCalendarPresenter.jsx
		votingsDocSummaryPresenter.jsx
		votingsMapPresenter.jsx
	products:
		ParliamentModel.js
		apiConfig.js
		firebaseConfig.js
		govSource:
		mobxReactiveMode.js
		resolvePromise.js
		utilities.js
	views:
		MenuView.jsx
		OpenRepButton.jsx
		docView.jsx
		mainView.jsx
		memberVoteView.jsx
		partyView.jsx
		repView.jsx
		sidebarVotingsCalendarView.jsx
		votingsDocSummaryView.jsx
		votingsMapView.jsx
	index.jsx
.firebaserc:
.gitignore:
firebase.json:
index.html:
package-lock.json:
prompts.md:
style.css:
vite.config.js: