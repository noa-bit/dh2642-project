import { observer } from "mobx-react-lite";
import { TimelineView } from "../views/timelineView.jsx";
import { VotingSelectorView } from "../views/votingSelectorView.jsx";
import { parties } from "../products/parties.js";
import { VOTE_OPTIONS, getConstituencies } from "../products/utilities.js";


export const TimelinePresenter = observer(
  function TimelinePresenter(props){
    // Alla datum som har voteringar, äldst först
    const dates = [...new Set(props.model.votingDocsArr.map(getDateACB))].sort();
    const index = dates.indexOf(props.model.selectedDate);
    const previous = (index > 0) ? dates[index - 1] : null;
    const next = (index >= 0 && index < dates.length - 1) ? dates[index + 1] : null;
    
    // Dagens frågor (betänkanden), var och en med sina förslagspunkter
    const questions = props.model.getQuestionsOnDate(props.model.selectedDate);
    const selectedQuestion =
      questions.find(question =>
        question.punkter.some(punkt => punkt.id === props.model.currentDocId)
      ) || questions[0] || null;


    return (
      <div className="homeControls">
        <TimelineView
          selected={dates.length > 0 ? props.model.selectedDate : null}
          previous={previous}
          next={next}
          onPreviousACB={onPreviousACB}
          onNextACB={onNextACB}/>
        <VotingSelectorView
          dates={[...dates].reverse()}
          selectedDate={props.model.selectedDate}
          onSelectDateACB={onSelectDateACB}
          parties={parties}
          partyFilters={props.model.mapPartyFilters}
          questions={questions}
          selectedQuestion={selectedQuestion}
          selectedDocId={props.model.currentDocId}
          onPartyFilterACB={onPartyFilterACB}
          onAllPartiesACB={onAllPartiesACB}
          constituencies={getConstituencies(props.model.currentDoc?.ledamoter)}
          constituencyFilters={props.model.mapConstituencyFilters}
          onConstituencyFilterACB={onConstituencyFilterACB}
          onClearFiltersACB={onClearFiltersACB}
          partyView={props.model.mapPartyView}
          onTogglePartyViewACB={onTogglePartyViewACB}
          onAllConstituenciesACB={onAllConstituenciesACB}
          voteOptions={VOTE_OPTIONS}
          voteFilter={props.model.mapVoteFilter}
          onVoteFilterACB={onVoteFilterACB}
          onChooseQuestionACB={onChooseQuestionACB}
          onChooseDocumentACB={onChooseDocumentACB}/>
      </div>
      
    );
    function onChooseDocumentACB(id){
      props.model.chooseDocument(id);
    }

    // Ny fråga: visa dess första förslagspunkt
    function onChooseQuestionACB(key){
      const question = questions.find(q => q.key === key);
      if (question) props.model.chooseDocument(question.punkter[0].id);
    }

    // Lägger till eller tar bort ett parti i filtret
    function onPartyFilterACB(partyCode){
      props.model.toggleMapParty(partyCode);
    }

    function onAllPartiesACB(){
      props.model.clearMapParties();
    }

    function onAllConstituenciesACB(){
      props.model.clearMapConstituencies();
    }

    function onTogglePartyViewACB(){
      props.model.toggleMapPartyView();
    }

    function onClearFiltersACB(){
      props.model.clearMapFilters();
    }

    // Lägger till eller tar bort en valkrets i filtret
    function onConstituencyFilterACB(constituency){
      props.model.toggleMapConstituency(constituency);
    }

    function onVoteFilterACB(vote){
      props.model.setMapVoteFilter(vote);
    }

    function getDateACB(element){
      return element.datum;
    }
    function onPreviousACB(){
      if (previous) props.model.chooseDate(previous);
    }
    function onNextACB(){
      if (next) props.model.chooseDate(next);
    }
    function onSelectDateACB(date){
      props.model.chooseDate(date);
    }
  }
);
