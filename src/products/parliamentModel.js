import { searchDocumentList, searchVoteList, searchDocument, searchPersonList, searchMemberVotes, searchAllMemberVotes } from "./govSource.js";
import { getVoting, getPersonList, getLikes } from "./firestoreSource.js";
import { resolvePromise } from "./resolvePromise.js";
import { parseHtmlToJson, todayAsString } from "./utilities.js";
import { when, runInAction } from "mobx";

export const model = {



  // search params 
  // sz: antal dokument per sökning (API:ets standard är bara 20, vilket gav
  // några få datum i december). Sorterat på datum, nyast först.
  docSearchParams: { sok: "", utformat: "json", doktyp: "", sz: "500", sort: "datum", sortorder: "desc"},
  voteSearchParams: { sz: "5000", utformat: "json"},
  personSearchParams: {utformat: "json", rdlstatus: "tjanst"},

  // promise states
  votingDocsPromiseState: {},
  votingListPromiseState: {},
  docPromiseState: {},
  likesForDocPromiseState: {},
  personPromiseState: {},
  peoplePromiseState: {},

  // data structures for gathering data from fetches
  votingDocsArr: [],
  votesArr: [],
  peopleArr: [],
  currentDocHtml: "",
  currentDoc: {},
  // dok_id (t.ex. "HE19SoU3p3") för den votering som är vald, sätts direkt vid val
  currentDocId: null,
  // Partikoder att framhäva i röstkartan (tom lista = alla partier)
  likesForDoc: [],
  // Den inloggades egna röster: dok_id för voteringar man röstat upp och ner
  // (läses från users/<uid> av userPersistence.js)
  userLikes: { liked: [], disliked: [] },


  mapPartyFilters: [],
  // Svar att framhäva i röstkartan ("Ja", "Nej", "Avstår", "Frånvarande" eller "" = alla)
  mapVoteFilter: "",
  // Valkretsar att framhäva i röstkartan (tom lista = alla valkretsar)
  mapConstituencyFilters: [],
  // Partivy: röstkartan grupperas efter parti i stället för valkrets
  mapPartyView: true,
  // Partiet man hovrar över i partivyn (partikod, "-" för partilösa) eller null
  mapHoveredParty: null,
  // Partiet man senast var inne på på partisidan (öppnas när man går till /party)
  lastPartyCode: "S",
  currentPerson: {},
  // Ledamöter som inte sitter kvar (finns inte i peopleArr), per intressent_id:
  // { bild, formerParty } från riksdagens persondata. null = hämtas just nu.
  formerMembers: {},
  // Ledamöternas röster under mandatperioden, per "intressent_id|riksmöten":
  // { status: "loading" | "done" | "error", ja, nej, avstar, franvarande, total }
  memberVoteStats: {},
  // Närvaro för alla ledamöter: { key: "rm,rm", status, byId: { id: { närvarande, total } } }
  memberAttendance: { key: "", status: "", byId: {} },

  // For showing data
  selectedMemberSeat: 1,
  selectedDate: todayAsString(),

  // true när inloggningsläget är känt och ev. sparade inställningar är återställda
  // (sätts av userPersistence.js)
  ready: false,
  //user
  loggedIn: false,

  setLoggedIn(val){
    this.loggedIn= val;
  },




  // Things for searching in the searchbar
    

  docSearchBarSearchParams: { 
      sok: "", utformat: "json", doktyp: "votering", 
      sz: "12", sort: "datum", sortorder: "desc"},
  docSearchBarSearchPromiseState: {},
  
  docSearchBarSearchVotingDocsArr: [],
  
  setDocSearchBarSearchVotingDocsArr(arr){
    this.docSearchBarSearchVotingDocsArr = [...arr];
  },


  
  docSearchBarQuery: "",
  
  setDocSearchBarQuery(newQuery){
    this.docSearchBarQuery = newQuery;
  },


  searchForDocSearchBarVotingDocs(){

    this.docSearchBarSearchVotingDocsArr = [];
    this.docSearchBarSearchPromiseState.data = {};

    this.docSearchBarSearchParams.sok = this.docSearchBarQuery;

    resolvePromise(
      searchDocumentList(this.docSearchBarSearchParams),
      this.docSearchBarSearchPromiseState,
      ()=>{
        //Saving the specific data we are after in our votingDocsArr when the promiseState is done. 
        if(this.docSearchBarSearchPromiseState.data){
          this.setDocSearchBarSearchVotingDocsArr(this.docSearchBarSearchPromiseState.data.dokumentlista.dokument);
        };
   
      });


  },





  initialize: async function () {
    

    // Ve import the data once
    await this.searchForVotingDocs();
    //await this.searchForPeople();

    
    // When we have gotten the votings we alter the date to be the date for the last voting
    // Väntar också på ready, så att en sparad position hinner återställas först
    when(
      () => this.votingDocsArr.length > 0 && this.ready,
      () => {
        // En sparad votering återställdes: behåll den
        if (this.currentDocId) return;

        // Annars öppnar sidan på det senaste datumet som har en votering
        const latestDate = this.votingDocsArr
          .map(doc => doc.datum)
          .reduce((latest, date) => (date > latest ? date : latest));
        this.chooseDate(latestDate);
      }
    );
  },



  setSelectedDate(date){ this.selectedDate = date; },

  // Byter datum och laddar dagens första votering, så att röstkartan alltid
  // visar en votering från det valda datumet
  chooseDate(date){
    this.setSelectedDate(date);

    const questions = this.getQuestionsOnDate(date);
    if (questions.length > 0) this.chooseDocument(questions[0].punkter[0].id);
  },

  // Väljer en votering (en förslagspunkt) och hämtar dess röster
  chooseDocument(id){
    this.currentDocId = id;
    this.searchForDocument(id);
  },

  setUserLikes(liked, disliked){
    this.userLikes = { liked: [...(liked || [])], disliked: [...(disliked || [])] };
  },

  // Röstar upp (1), ner (-1) eller tar bort rösten (0) på en votering, bara i modellen.
  // Presentern sparar sedan i Firestore.
  setUserLike(dokId, value){
    const liked = this.userLikes.liked.filter(id => id !== dokId);
    const disliked = this.userLikes.disliked.filter(id => id !== dokId);
    if (value === 1) liked.push(dokId);
    if (value === -1) disliked.push(dokId);
    this.userLikes = { liked, disliked };
  },

  // Lägger till partiet i filtret, eller tar bort det om det redan är valt
  toggleMapParty(partyCode){
    if (this.mapPartyFilters.includes(partyCode)) {
      this.mapPartyFilters = this.mapPartyFilters.filter(code => code !== partyCode);
    } else {
      this.mapPartyFilters = [...this.mapPartyFilters, partyCode];
    }
  },

  // Visar en votering (från partisidan) i röstkartan, med bara det partiet i filtret.
  // Voteringen hittas på riksmöte, beteckning och förslagspunkt. Finns den inte bland
  // de hämtade voteringsdokumenten sätts bara partifiltret.
  showVotingOnMap(rm, beteckning, punkt, partyCode){
    this.mapPartyFilters = partyCode ? [partyCode] : [];
    this.mapConstituencyFilters = [];
    this.mapVoteFilter = "";

    const doc = this.votingDocsArr.find(d =>
      d.rm === rm &&
      d.beteckning === beteckning &&
      (Number(d.tempbeteckning) || 0) === (Number(punkt) || 0)
    );
    if (!doc) return;

    this.setSelectedDate(doc.datum);
    this.chooseDocument(doc.dok_id);
  },

  toggleMapPartyView(){
    this.mapPartyView = !this.mapPartyView;
    this.mapHoveredParty = null;
  },

  setMapHoveredParty(partyCode){
    this.mapHoveredParty = partyCode;
  },

  clearMapParties(){
    this.mapPartyFilters = [];
  },

  setMapVoteFilter(vote){
    this.mapVoteFilter = vote;
  },

  clearMapFilters(){
    this.mapPartyFilters = [];
    this.mapConstituencyFilters = [];
    this.mapVoteFilter = "";
  },

  clearMapConstituencies(){
    this.mapConstituencyFilters = [];
  },

  // Lägger till valkretsen i filtret, eller tar bort den om den redan är vald
  toggleMapConstituency(constituency){
    if (this.mapConstituencyFilters.includes(constituency)) {
      this.mapConstituencyFilters = this.mapConstituencyFilters.filter(name => name !== constituency);
    } else {
      this.mapConstituencyFilters = [...this.mapConstituencyFilters, constituency];
    }
  },

  // Grupperar dagens voteringar per fråga (betänkande). Varje voteringsdokument
  // är en förslagspunkt; beteckning (t.ex. "SoU3") och riksmöte anger frågan och
  // tempbeteckning punktens nummer (0 = ingen punkt, t.ex. statsministeromröstning).
  getQuestionsOnDate(date){
    const questions = new Map();

    this.votingDocsArr
      .filter(doc => doc.datum === date)
      .forEach(doc => {
        const key = doc.rm + ":" + doc.beteckning;

        if (!questions.has(key)) {
          questions.set(key, {
            key,
            beteckning: doc.beteckning,
            label: doc.undertitel || (doc.titel || "").replace(/^Omröstning:\s*/, ""),
            punkter: []
          });
        }

        questions.get(key).punkter.push({
          id: doc.dok_id,
          punkt: Number(doc.tempbeteckning) || 0
        });
      });

    return [...questions.values()].map(question => ({
      ...question,
      punkter: [...question.punkter].sort((a, b) => a.punkt - b.punkt)
    }));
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

  // Hämtar voteringen från Firestore-cachen (eller via getRecord om den saknas)
  searchForDocument(id){
    resolvePromise(
      getVoting(id),
      this.docPromiseState,
      ()=>{
        const voting = this.docPromiseState.data;
        this.setCurrentDoc({ ...voting, dok_id: voting.dokId });
      }
    );
  },

  searchForLikesForDoc(id) {
    resolvePromise(
      getLikes(id),
      this.likesForDocPromiseState,
      () => {
        if (this.likesForDocPromiseState.data) {
          this.likesForDoc = this.likesForDocPromiseState.data;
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

  // Sant när den valda voteringen inte gick att hämta. Då visas fortfarande den förra
  // voteringen (currentDoc), så vyerna måste visa att den inte stämmer med valet.
  isCurrentDocFailed(){
    return Boolean(this.docPromiseState.error) && this.currentDoc?.dok_id !== this.currentDocId;
  },

  // Sant medan en nyvald votering hämtas. Kartan och kortet visar då fortfarande den
  // förra voteringen, så vyerna måste visa att den nya är på väg.
  isCurrentDocLoading(){
    return Boolean(this.currentDocId) && Boolean(this.currentDoc?.dok_id) &&
      this.currentDoc.dok_id !== this.currentDocId && !this.docPromiseState.error;
  },

  retryCurrentDoc(){
    this.searchForDocument(this.currentDocId);
  },

  setLastPartyCode(code){
    this.lastPartyCode = code;
  },

  setSelectedMemberSeat(seat){
    this.selectedMemberSeat = seat;
  },

  
    searchForPerson(personId) {
      const params = {
        utformat: "json",
        iid: personId
      };

      resolvePromise(
        searchPersonList(params),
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
    resolvePromise(getPersonList(), this.peoplePromiseState, () => {
      runInAction(() => {
        this.peopleArr = this.peoplePromiseState.data;
      });
    });
  },

  getCurrentMembers() {
    return this.peopleArr;
  },

  // Hämtar hur en ledamot har röstat under de angivna riksmötena (en gång per ledamot)
  // Hämtar hur många voteringar varje ledamot röstat i (Ja/Nej/Avstår) under riksmötena
  lookUpAttendance(riksmoten) {
    const key = riksmoten.join(",");
    if (riksmoten.length === 0) return;
    if (this.memberAttendance.key === key && this.memberAttendance.status !== "error") return;
    const self = this;
    this.memberAttendance = { key, status: "loading", byId: {} };

    function gotVotesACB(data) {
      const rows = data?.voteringlista?.votering;
      const byId = {};
      (Array.isArray(rows) ? rows : rows ? [rows] : []).forEach(row => {
        const count = name => Number(row[name]) || 0;
        const present = count("Ja") + count("Nej") + count("Avstår");
        byId[row.intressent_id] = { present, total: present + count("Frånvarande") };
      });
      runInAction(() => { self.memberAttendance = { key, status: "done", byId }; });
    }

    function failedACB() {
      runInAction(() => { self.memberAttendance = { key, status: "error", byId: {} }; });
    }

    searchAllMemberVotes(riksmoten).then(gotVotesACB).catch(failedACB);
  },

  lookUpMemberVotes(id, riksmoten) {
    const key = id + "|" + riksmoten.join(",");
    if (!id || riksmoten.length === 0 || this.memberVoteStats[key]?.status === "loading" || this.memberVoteStats[key]?.status === "done") return;
    const self = this;
    setStats({ status: "loading" });

    function setStats(stats) {
      runInAction(() => { self.memberVoteStats = { ...self.memberVoteStats, [key]: stats }; });
    }

    function gotVotesACB(data) {
      const rows = data?.voteringlista?.votering;
      const row = (Array.isArray(rows) ? rows : rows ? [rows] : [])
        .find(r => r.intressent_id === id) || {};
      const count = name => Number(row[name]) || 0;
      const stats = {
        status: "done",
        ja: count("Ja"),
        nej: count("Nej"),
        avstar: count("Avstår"),
        franvarande: count("Frånvarande"),
      };
      stats.total = stats.ja + stats.nej + stats.avstar + stats.franvarande;
      setStats(stats);
    }

    function failedACB() { setStats({ status: "error" }); }

    searchMemberVotes(id, riksmoten).then(gotVotesACB).catch(failedACB);
  },

  // Hämtar bild och tidigare parti för en ledamot som inte sitter kvar i riksdagen
  // (en gång per ledamot). Partilösa ("politiska vildar") har parti "-" i voteringen;
  // partiet de lämnade står i persondatan som TidigarePartibeteckning.
  lookUpFormerMember(id) {
    if (!id || id in this.formerMembers) return;
    const self = this;
    this.formerMembers = { ...this.formerMembers, [id]: null };

    function gotPersonACB(data) {
      const people = data?.personlista?.person;
      const list = Array.isArray(people) ? people : people ? [people] : [];
      const person = list.find(p => p.intressent_id === id);
      const details = person?.personuppgift?.uppgift || [];
      const formerParty = details.find(d => d.kod === "TidigarePartibeteckning")?.uppgift;
      runInAction(() => {
        self.formerMembers = {
          ...self.formerMembers,
          [id]: {
            bild: person?.bild_url_192 || null,
            formerParty: (Array.isArray(formerParty) ? formerParty[0] : formerParty) || null
          }
        };
      });
    }

    // Gick det inte att hämta försöker vi igen nästa gång man hovrar
    function failedACB() {
      runInAction(() => {
        const rest = { ...self.formerMembers };
        delete rest[id];
        self.formerMembers = rest;
      });
    }

    searchPersonList({ utformat: "json", iid: id, rdlstatus: "samtliga" })
      .then(gotPersonACB)
      .catch(failedACB);
  },
}
