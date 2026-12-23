# Spec: Firestore cache of the Riksdagen API

*Status: draft from interview, 2026-12-08. Phase 1 covers votings only.*

## 1. Goal

Today every view fetches straight from `data.riksdagen.se` (see `src/products/govSource.js`). This project puts a Firebase copy in between, for three reasons:

- **Data for LLM summaries.** The server needs the records anyway for the summary pipeline.
- **Speed and fewer API calls.** Pages read from Firestore instead of calling riksdagen every time.
- **Member voting history.** "How did member X vote?" can't be answered by riksdagen in one call.

Cross-record queries beyond member history are **not** a requirement for now.

The cache is built as a **generic engine** with one registered **type** per kind of data. Phase 1 registers only `votings`.

## 2. Scope

**In scope (phase 1)**
- The generic engine: look up the cache, claim the job with a lock, fetch, reshape, save, record errors.
- The `votings` type: every voting from riksmöte **2022/23** (start of the 2022 term) until now, plus new ones as they are published.
- Per voting: metadata, party totals, and one row per member (seat, vote, member ID). This serves:
  - the **seat map** per voting (existing feature on the main page),
  - the **history per member** on `/rep/:personId` (new feature).
- A one-time backfill script, a nightly job, a callable function for misses, Firestore rules, and a drop-in client source module.

**Out of scope**
- Votings from before 2022/23. They aren't listed or reachable.
- Other types (members, documents, committee reports). The engine must allow them, but they come in later phases.
- Storing raw riksdagen responses or HTML.
- Large-document storage (Cloud Storage). Deferred to the documents phase.

## 3. Decisions

| Topic | Decision |
|---|---|
| Unit of a voting | One `votering_id`. A vote document (`doktyp=votering`, e.g. `HE19SoU3p2`) is in practice one voting (one proposal point). |
| Document key | `votings/{votering_id}`, with `dokId` stored as a field and queried for lookups by document. |
| Sources | `voteringlista` for member rows; the vote document for heading, subtitle and official totals. Both are merged into one record. |
| Format | Reshaped only. No raw copy; reshaping changes are fixed by re-fetching. |
| Member rows | Subcollection `votings/{id}/members/{intressent_id}`, with date and title copied into each row. |
| Member history | Collection-group query on `members` by `intressentId`, sorted by `date` desc (one composite index). |
| Index vs full record | Same document. A `status` field tracks progress. |
| Who writes | Only Cloud Functions and the admin backfill script. Browsers only read. |
| Client read path | Firestore first; call a function only on a miss. |
| Client integration | Drop-in source module `firestoreSource.js` with promise-returning functions, so `resolvePromise` keeps working. |
| Data shape for views | New field names; the views that read vote data are updated. |
| Backfill | Local Node script, full records from 2022/23 to now, with a dry run first. |
| New votings | The nightly job pages `dokumentlista?doktyp=votering` by date from a saved cursor, then fetches each new voting. |
| Nightly refresh | Votes are final and never refreshed. Members and documents not yet decided are refreshed once those types exist (phase 2). |
| Riksdagen down on a miss | Show an error with a retry button. No browser fallback to riksdagen. |
| Cost guardrails | Budget alert, plus a dry run with an estimate before the backfill writes anything. No hard caps in code. |
| Development | Firebase emulators (Firestore and Functions) with seeded data. |

## 4. Verified facts about the riksdagen API (2026-12-08)

- **`voteringlista` rows** (one per member per voting) contain:
  - `votering_id`, `dok_id` (the vote document's ID), `rm`, `beteckning`, `punkt`,
  - `intressent_id`, `namn`, `fornamn`, `efternamn`, `parti`, `valkrets`,
  - `banknummer` (seat), `rost`, `avser` (e.g. "sakfrågan"), `votering` (e.g. "huvud"), `systemdatum`.
- **Querying one point works:** `voteringlista/?rm=2026/27&bet=SoU3&punkt=2` returned 349 rows and exactly one `votering_id`.
- **Vote documents:** `dokumentlista/?doktyp=votering` lists one document per proposal point (`…p2`, `…p3`). The vote document `HE19SoU3p2` is about 53,000 characters of HTML and contains one `vottabell`.
- **Vote documents per riksmöte:**

  | Riksmöte | Vote documents |
  |---|---|
  | 2022/23 | 563 |
  | 2023/24 | 590 |
  | 2024/25 | 652 |
  | 2025/26 | 791 |
  | 2026/27 | 18 (so far) |
  | **Total** | **about 2,600** |

## 5. Firestore data model

### `votings/{votering_id}`

```
status:        "pending" | "full" | "error"
dokId:         "HE19SoU3p2"            // vote document
rm:            "2026/27"
beteckning:    "SoU3"
punkt:         2
date:          Timestamp               // when the vote was held
title:         "En förändrad abortlag"
heading:       "Omröstning: betänkande 2026/27:SoU3 …, förslagspunkt 2"
avser:         "sakfrågan"
totals:        { yes, no, abstain, absent }
partyTotals:   [{ party: "S", yes, no, abstain, absent }, …]
fetchedAt:     Timestamp
schemaVersion: 1                       // raise when reshaping changes → triggers re-fetch
error?:        string                  // when status = "error"
startedAt?:    Timestamp               // when status = "pending" (lock)
```

### `votings/{votering_id}/members/{intressent_id}`

```
intressentId, name, firstName, lastName, party, constituency,
seat,          // from banknummer
vote,          // "Ja" | "Nej" | "Avstår" | "Frånvarande"
avser,
// copied from the parent, for history queries without extra reads:
votingId, dokId, date, title
```

### `meta/sync`

```
votings: { lastDocDate, lastRunAt, lastRunAdded, lastError? }
```

### Indexes

- **Collection group `members`:** `intressentId ASC, date DESC` (member history).
- **`votings`:** `date DESC` (list view, automatic) and `dokId` equality (automatic).

### Security rules

```
match /votings/{id} { allow read: if true; allow write: if false; }
match /{path=**}/members/{mid} { allow read: if true; allow write: if false; }
match /meta/{doc} { allow read, write: if false; }
```

## 6. Server architecture (`functions/`)

```
functions/
  index.js              ← exports getRecord (callable) and nightlySync (scheduled)
  firestore.js          ← firebase-admin init, exports db
  cache/
    engine.js           ← generic: getOrFetch, claim lock, save, error handling
    registry.js         ← { votings: votingsType, … }
    types/
      votings.js        ← the votings type config
  riksdagen/
    client.js           ← fetchJson with timeout, shared by all types
  scripts/
    backfill.js         ← local Node script (run by hand, never deployed)
```

### Type config contract

Each type file exports an object like this:

```js
export const votingsType = {
  collection: "votings",
  schemaVersion: 1,
  validateId: (id) => /^[0-9A-F-]{36}$/i.test(id),
  fetch: async (id) => { /* voteringlista rows + vote document */ },
  reshape: (fetched) => ({ record, children: { members: [...] } }),
  isFresh: (record) => true,                // votes are final
  discoverNew: async (cursor) => ({ ids, nextCursor }),  // nightly
};
```

### Engine behaviour (`getOrFetch(type, id)`)

1. **Check the ID:** reject IDs that fail `validateId`.
2. **Claim the job in a transaction:**
   - `full`, the current `schemaVersion` and `isFresh` → return the existing record.
   - `pending` and started less than 5 minutes ago → return "pending" (another run is working on it).
   - Otherwise → write `status: "pending"` with `startedAt`, merged so older data stays visible.
3. **Fetch and reshape:** `type.fetch(id)`, then `type.reshape(...)`.
4. **Write:** the record and its children in batches (at most 500 operations per batch), parent last with `status: "full"`.
5. **On error:** write `status: "error"` with the message, then rethrow.

### `getRecord` (callable)

- **Input:** `{ type, id }`. `type` must exist in the registry, and the ID must pass `validateId`.
- **Output:** the saved record, so the drop-in client gets data back from the same promise.
- Uses the same region as Firestore.

### `nightlySync` (scheduled)

- Runs at 03:00 Europe/Stockholm.
- For each type with `discoverNew`: read the cursor from `meta/sync`, discover new IDs, call `getOrFetch` for each, then advance the cursor.
- **For votings:** page `dokumentlista?doktyp=votering` sorted by date, from `lastDocDate`. For each new `dok_id`, look up its voting through `voteringlista` (by `rm` + `bet` + `punkt`).

### Backfill script (`functions/scripts/backfill.js`)

- Runs locally with a **service-account key**, which is never committed (add it to `.gitignore`).
- **Range:** riksmöte 2022/23 through the current one, one at a time.
- **`--dry-run`:** counts votings and member rows that would be written, and prints estimated Firestore writes, storage and cost. Writes nothing.
- **Resumable:** skips votings that are already `full` with the current `schemaVersion`.
- Pauses between riksdagen requests.
- **Expected size:** about 2,600 votings × ~350 documents ≈ **900,000 writes** and a few hundred MB including indexes. Verify with the dry run.

## 7. Client integration (`src/`)

### New module `src/products/firestoreSource.js`

It returns promises, like `govSource.js`:

- **`listVotings({ rm, limit, startAfter })`:** newest first, from `votings`.
- **`getVotingByDokId(dokId)`:** query `votings` where `dokId == dokId`. On a miss or `error`, call `getRecord`. Returns a voting with its members.
- **`getVoting(voteringId)`:** read the voting and its `members`. On a miss, call `getRecord`.
- **`getMemberVoteHistory(intressentId, { limit, startAfter })`:** collection-group query on `members`.

### Model and views

- **Model:** `ParliamentModel.js` switches from `searchForVotingDocs`/`searchForDocument` + `parseHtmlToJson` to the new functions. `resolvePromise` is unchanged.
- **Sidebar:** still lists vote documents (from `listVotings`) and still passes a `dokId` when one is chosen.
- **Views using the new field names:** `votingsMapView.jsx` and `memberVoteView.jsx` (`seat`, `vote`, `name`, `party`) and `votingsDocSummaryView.jsx` (`heading`, `title`, `date`, `partyTotals`).
- **Rep page:** `/rep/:personId` gets a voting history list from `getMemberVoteHistory`.
- **Errors:** a failed load shows an error with a retry button that calls the same model method again.

## 8. Development and operations

- **Local work:** `firebase emulators:start` (Firestore and Functions), with a seed script that loads a few real votings into the emulator.
- **Before deploying:** set the Google Cloud budget alert (e.g. 5 / 10 / 20 USD), run the backfill dry run, review the numbers, then run the real backfill.
- **Git:** never commit the service-account key, `functions/.secret.local` or `.env*`.

## 9. Open questions

1. **Two votings for one point:** a point voted on separately for its decision and its reasoning may produce two `votering_id`s for one `dok_id`. Check how often this happens, and what `getVotingByDokId` returns then.
2. **Votes without a committee report:** e.g. `HE191130-1`, the vote on the Speaker's proposal for prime minister. Check that the `rm`+`bet`+`punkt` lookup works for these, or find another mapping from `dok_id` to `votering_id`.
3. **What `dokumentlista` exposes:** whether it gives `bet` and `punkt` directly, or they must be parsed from the `dok_id` or title.
4. **Paging limits:** the maximum `sz` and how paging works for `voteringlista` and `dokumentlista`.
5. **Official vs counted totals:** whether the vote document's totals always match counts from the `voteringlista` rows, and which one wins if they differ.
6. **Firestore region:** must match the functions' region.
7. **Large-document storage:** decide in the documents phase. Committee reports are estimated at a few hundred MB of text.
8. **Phase 2 types:** members (refreshed nightly) and documents (refreshed until decided). Connect the documents type to the LLM summary pipeline.

## 10. Phases

1. **Engine + votings:**
   - engine, registry, votings type, `getRecord`, rules, indexes, emulator setup;
   - backfill dry run, then the real backfill;
   - `firestoreSource.js` and the model/view switch for the main page.
2. **History per member:** collection-group index and the rep-page history view.
3. **Nightly sync:** `discoverNew` for votings, the cursor, the budget alert.
4. **Later:** members and documents types, refreshing open documents, connecting the LLM pipeline.
