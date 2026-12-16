import { observer } from "mobx-react-lite";
import { MainView } from "../views/mainView.jsx";
import { MemberVoteView } from "../views/memberVoteView.jsx";
import { SidebarVotingsCalendarPresenter } from "../presenters/sidebarVotingsCalendarPresenter.jsx";
import { VotingsDocSummaryPresenter } from "../presenters/votingsDocSummaryPresenter.jsx";
import { UserLikePresenter } from "../presenters/userLikePresenter.jsx";
import { VotingsMapPresenter } from "../presenters/votingsMapPresenter.jsx";
import { TimelinePresenter } from "../presenters/timelinePresenter.jsx";
import { BackButtonView } from "../views/backButtonView.jsx";
import { DocSearchBarView } from "../views/docSearchBarView.jsx";
import { DocSearchBarResult } from "../views/docSearchBarResultView.jsx";
import { useLocation, useNavigate } from "react-router-dom";
import { findParty, ALL_PARTIES } from "../products/parties.js";
import { getRiksdagenSearchLink } from "../products/utilities.js";
import "/style.css";

// Sidebaren (SidebarVotingsCalendarPresenter) är borttagen från startsidan för att matcha designen.
// Lägg tillbaka den här, och sätt --sidebar-space till calc(200px + 1rem) i style.css (.timeline,
// .votingQuestion, .votingMap), om den behövs igen.

export const MainPresenter = observer(

  function MainPresenter(props){
    // Kom man hit från en votering på partisidan visas en tillbakaknapp dit
    const location = useLocation();
    const navigate = useNavigate();
    const fromParty = location.state?.fromParty === ALL_PARTIES.code ? ALL_PARTIES : findParty(location.state?.fromParty);
    
    /*
    useEffect(() => {
      props.model.searchForPeople();
    }, [props.model]);
    */

    // Den valda voteringen gick inte att hämta: kortet visar ett fel och kartan tonas ner
    const docFailed = props.model.isCurrentDocFailed();



    return (
      <div className="flexparent">
        <main className="main-content">
          
          {/*
          <button onClick={()=>{props.model.searchForVotingDocs()}}>DEBUG SEARCH FOR VOTINGS</button>
          <button onClick={()=>{props.model.searchForPeople()}}>DEBUG SEARCH FOR PEOPLE</button>
          */}
      
          {/* Två kolumner: datum, rullgardiner och röstkarta till vänster,
              kort med rubrik, beskrivning och förklaring till höger */}
          <div className="home">
            <div className="homeLeft">
              <TimelinePresenter
                model={props.model}
                currentDoc={props.model.currentDoc}
                votingDocsArr={props.model.votingDocsArr}/>
              <VotingsMapPresenter
                currentDoc={props.model.currentDoc}
                partyFilters={props.model.mapPartyFilters}
                constituencyFilters={props.model.mapConstituencyFilters}
                voteFilter={props.model.mapVoteFilter}
                partyView={props.model.mapPartyView}
                model={props.model}
                stale={docFailed}
                selectMemberSeatACB={selectMemberSeatACB}/>
            </div>
            
            <div className="homeCards">
              
                <aside className="homeCard">
                {fromParty && (
                  <BackButtonView
                    text={"Tillbaka till " + (fromParty === ALL_PARTIES ? "alla partier" : fromParty.name)}
                    onBackACB={backToPartyACB}/>
                )}
                <VotingsDocSummaryPresenter
                  currentDoc={props.model.currentDoc}
                  partyFilters={props.model.mapPartyFilters}
                  constituencyFilters={props.model.mapConstituencyFilters}
                  voteFilter={props.model.mapVoteFilter}
                  partyView={props.model.mapPartyView}
                  hoveredParty={props.model.mapHoveredParty}
                  failed={docFailed}
                  onRetryACB={retryDocACB}>
                  {/* Gilla/ogilla står i kortet, bredvid Ja/Nej/Avstår/Frånvarande */}
                  <UserLikePresenter model={props.model}/>
                </VotingsDocSummaryPresenter>
              </aside>

              <aside className="homeCard">
                <DocSearchBarView 
                  query={props.model.docSearchBarQuery}
                  onSearchACB={onDocSearchBarSearchACB}/>
                <DocSearchBarResult
                  resultArr={props.model.docSearchBarSearchVotingDocsArr}
                  onChooseDocumentACB={onChooseDocumentACB}
                  triedToSearch={props.model.docSearchBarQuery.length > 0}
                  docLink={getRiksdagenSearchLink(props.model.docSearchBarQuery)}/>
              </aside>

            </div>

          </div>
        </main>
      </div>
    );

    function retryDocACB(){
      props.model.retryCurrentDoc();
    }

    function backToPartyACB(){
      navigate("/party/" + fromParty.code);
    }

    function selectMemberSeatACB(seat){
      console.log("From mainPresenter "+seat);
      props.model.setSelectedMemberSeat(seat);
    }

    function onDocSearchBarSearchACB(query){
      props.model.setDocSearchBarQuery(query);
      console.log(props.model.docSearchBarQuery);

      props.model.searchForDocSearchBarVotingDocs()
    }

    async function onChooseDocumentACB(id, date){
      await props.model.chooseDocument(id);
      console.log("I mainP "+date);
      props.model.setSelectedDate(date);
    }
  }
);
