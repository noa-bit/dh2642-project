import { searchDocumentList, searchVoteList, searchDocument, searchPersonList } from "./govSource.js";
import { resolvePromise } from "./resolvePromise.js";
import { parseHtmlToJson } from "./utilities.js";
import { runInAction } from "mobx";

export const model = {

  // search params 
  docSearchParams: { sok: "", utformat: "json", doktyp: ""},
  voteSearchParams: { sz: "5000", utformat: "json"},
  personSearchParams: {utformat: "json", rdlstatus: "tjanst"},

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

  // Votings filters
  selectedResult: "",
  selectedCommittee: "",
  selectedType: "",

  setSelectedDate(date){ this.selectedDate = date; },

  // Votings filter methods
  setSelectedResult(result) {
    this.selectedResult = result;
  },

  setSelectedCommittee(committee) {
    this.selectedCommittee = committee;
  },

  setSelectedType(type) {
    this.selectedType = type;
  },

  resetVotingsFilters() {
    this.selectedResult = "";
    this.selectedCommittee = "";
    this.selectedType = "";
  },
  
  setDoktyp(type) { this.docSearchParams["doktyp"] = type; },

  searchForVotingDocs(){
   
    this.setDoktyp("votering");

    //The search promise

    //Saving it in the promiseState
    resolvePromise(
      searchDocumentList(this.docSearchParams),
      this.votingDocsPromiseState,
      ()=>{
        //Saving the specific data we are after in our votingDocsArr when the promiseState is done. 
        if(this.votingDocsPromiseState.data){
          this.setVotingDocsArr(this.votingDocsPromiseState.data.dokumentlista.dokument);
        };
   
      });


    // I (Leo) am not sure how to do this the right way. PromiseState seems useful to gather data
    // abt the (latest) fetch, but I think we need a bigger more "permanent" structure that collects
    // data from multiple fetches, but does not remember everutyhin from every fetch. So now it is
    // kind of duplicate (26 nov 12:13)
    
  },

 
searchForVoteList() {
  console.log("STARTAR HÄMTNING AV RÖSTLISTA");
  console.log("SÖKPARAMETRAR:", this.voteSearchParams);

  resolvePromise(
    searchVoteList(this.voteSearchParams),
    this.votingListPromiseState,
    () => {
      console.log(
        "SVAR FRÅN RÖST-API:",
        this.votingListPromiseState.data
      );

      const data = this.votingListPromiseState.data;

      if (data) {
        console.log("NYCKLAR I API-SVARET:", Object.keys(data));

        const votes = data?.voteringlista?.votering;

        console.log("RÖSTPOSTER FRÅN API:", votes);

        if (votes) {
          this.setVotesArr(
            Array.isArray(votes) ? votes : [votes]
          );

          console.log(
            "ANTAL SPARADE RÖSTPOSTER:",
            this.votesArr.length
          );
        }
      }
    }
  );
},


  searchForDocument(id){
    resolvePromise(
      searchDocument(id),
      this.docPromiseState,
      ()=>{
        if(this.docPromiseState?.data?.dokumentstatus?.dokument?.html){

          this.setCurrentDocHtml(this.docPromiseState.data.dokumentstatus.dokument.html);

          this.setCurrentDoc(parseHtmlToJson(this.currentDocHtml));

          this.currentDoc["dok_id"] = id;
          console.log("PARSED PROTOKOLL:", this.currentDoc);
          console.log("HTML PROTOKOLL:", this.currentDocHtml);

        }
      }
    );
  },

  setVotingDocsArr(arr){
    this.votingDocsArr = [...arr];
  },

  setVotesArr(arr){
    this.votesArr = [...arr];
  },

  addToVotingsArr(arr){
    this.votingDocsArr = [...this.votingDocsArr, ...arr];
  },

  getVotingsArr(){
    return [...this.votingDocsArr];
  },

  setCurrentDocHtml(docHtml){ this.currentDocHtml = docHtml; },

  setCurrentDoc(doc){ this.currentDoc = doc; },

  setSelectedMemberSeat(seat){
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
  },
}
