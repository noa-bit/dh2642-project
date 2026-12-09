
import {
  searchDocumentList,
  searchVoteList,
  searchDocument,
  searchPersonList
} from "./govSource.js";

import { resolvePromise } from "./resolvePromise.js";
import { parseHtmlToJson } from "./utilities.js";
import { runInAction } from "mobx";

export const model = {

  // search params
  docSearchParams: {
    sok: "",
    utformat: "json",
    doktyp: ""
  },

  voteSearchParams: {
    sz: "5000",
    utformat: "json"
  },

  personSearchParams: {
    utformat: "json",
    rdlstatus: "tjanst"
  },

  // promise states
  votingDocsPromiseState: {},
  votingListPromiseState: {},
  docPromiseState: {},
  personPromiseState: {},

  // data structures for gathering data from fetches
  votingDocsArr: [],
  votesArr: [],
  peopleArr: [],
  currentDocHtml: "",
  currentDoc: {},
  currentPerson: {},

  // For showing data
  selectedMemberSeat: 1,
  selectedDate: "",

  setSelectedDate(date) {
    this.selectedDate = date;
  },

  setDoktyp(type) {
    this.docSearchParams["doktyp"] = type;
  },

  searchForVotingDocs() {

    this.setDoktyp("votering");

    resolvePromise(
      searchDocumentList(this.docSearchParams),
      this.votingDocsPromiseState,
      () => {
        if (this.votingDocsPromiseState.data) {
          const documents =
            this.votingDocsPromiseState.data.dokumentlista.dokument;

          const documentsArray = Array.isArray(documents)
            ? documents
            : documents
              ? [documents]
              : [];

          this.setVotingDocsArr(documentsArray);

          // Välj det senaste datumet med ett omröstningsprotokoll
          const latestDate = documentsArray
            .map(document => document.datum)
            .filter(Boolean)
            .sort()
            .at(-1);

          if (latestDate) {
            this.setSelectedDate(latestDate);
          }
        }
      }
    );
  },

  searchForVoteList() {

    resolvePromise(
      searchVoteList(this.voteSearchParams),
      this.votingListPromiseState,
      () => {
        if (this.votingListPromiseState.data) {
          this.setVotesArr(
            this.votingListPromiseState.data.voteringlista.votering
          );

          console.log(
            "RÖSTALTERNATIV:",
            [...new Set(this.votesArr.map(vote => vote.rost))]
          );

          console.log(
            "DE FÖRSTA 10 RÖSTPOSTERNA:",
            this.votesArr.slice(0, 10).map(vote => ({
              votering_id: vote.votering_id,
              datum: vote.systemdatum,
              namn: vote.namn,
              parti: vote.parti,
              rost: vote.rost,
              votering: vote.votering
            }))
          );

          const uniqueVotings = [
            ...new Map(
              this.votesArr.map(vote => [
                vote.votering_id,
                vote
              ])
            ).values()
          ];

          console.log(
            "DE 10 FÖRSTA UNIKA VOTERINGARNA:",
            uniqueVotings.slice(0, 10).map(vote => ({
              votering_id: vote.votering_id,
              datum: vote.systemdatum,
              beteckning: vote.beteckning,
              punkt: vote.punkt,
              avser: vote.avser
            }))
          );
        }
      }
    );
  },

  searchForDocument(id) {
    resolvePromise(
      searchDocument(id),
      this.docPromiseState,
      () => {
        if (this.docPromiseState?.data?.dokumentstatus?.dokument?.html) {
          this.setCurrentDocHtml(
            this.docPromiseState.data.dokumentstatus.dokument.html
          );

          this.setCurrentDoc(
            parseHtmlToJson(this.currentDocHtml)
          );

          this.currentDoc["dok_id"] = id;
        }
      }
    );
  },

  setVotingDocsArr(arr) {
    this.votingDocsArr = [...arr];
  },

  setVotesArr(arr) {
    this.votesArr = [...arr];
  },

  addToVotingsArr(arr) {
    this.votingDocsArr = [
      ...this.votingDocsArr,
      ...arr
    ];
  },

  getVotingsArr() {
    return [...this.votingDocsArr];
  },

  setCurrentDocHtml(docHtml) {
    this.currentDocHtml = docHtml;
  },

  setCurrentDoc(doc) {
    this.currentDoc = doc;
  },

  setSelectedMemberSeat(seat) {
    this.selectedMemberSeat = seat;
  },

  searchForPerson(personId) {
    resolvePromise(
      searchPersonList(this.personSearchParams),
      this.personPromiseState,
      () => {
        if (this.personPromiseState.data) {
          const people =
            this.personPromiseState.data.personlista.person;

          const personArray = Array.isArray(people)
            ? people
            : [people];

          const foundPerson = personArray.find(
            person => person.intressent_id === personId
          );

          this.setCurrentPerson(foundPerson || {});
        }
      }
    );
  },

  setCurrentPerson(person) {
    this.currentPerson = person;
  },

  searchForPeople() {
    resolvePromise(
      searchPersonList(this.personSearchParams),
      this.personPromiseState,
      () => {
        if (this.personPromiseState.data) {
          const people =
            this.personPromiseState.data.personlista.person;

          const personArray = Array.isArray(people)
            ? people
            : people
              ? [people]
              : [];

          runInAction(() => {
            this.peopleArr = personArray;
          });
        }
      }
    );
  },

  getCurrentMembers() {
    return this.peopleArr;
  }
};
