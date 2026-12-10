import { searchDocumentList, searchVoteList, searchDocument, searchPersonList } from "./govSource.js";
import { resolvePromise } from "./resolvePromise.js";
import { parseHtmlToJson, todayAsString } from "./utilities.js";
import { when, runInAction } from "mobx";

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
  selectedDate: todayAsString(),




  initialize: async function () {
    

    // Ve import the data once
    await this.searchForVotingDocs();
    //await this.searchForPeople();

    
    // When we have gotten the votings we alter the date to be the date for the last voting
    when(
      () => this.votingDocsArr.length > 0,
      () => {
        console.log(this.votingDocsArr[0]?.datum);

        this.setSelectedDate(this.votingDocsArr[0]?.datum);
      }
    );
  },



  setSelectedDate(date){ this.selectedDate = date; },


  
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

  searchForVoteList(){
    

    resolvePromise(
      searchVoteList(this.voteSearchParams),
      this.votingListPromiseState,
      ()=>{
        if(this.votingListPromiseState.data){
          this.setVotesArr(this.votingListPromiseState.data.voteringlista.votering);
                    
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
              this.votesArr.map(vote => [vote.votering_id, vote])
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

  searchForDocument(id){
    resolvePromise(
      searchDocument(id),
      this.docPromiseState,
      ()=>{
        if(this.docPromiseState?.data?.dokumentstatus?.dokument?.html){

          this.setCurrentDocHtml(this.docPromiseState.data.dokumentstatus.dokument.html);

          this.setCurrentDoc(parseHtmlToJson(this.currentDocHtml));

          this.currentDoc["dok_id"] = id;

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
