import { observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { TimelineView } from "../views/timelineView.jsx";
import { MonthCalendarView } from "../views/monthCalendarView.jsx";
import { VotingSelectorView } from "../views/votingSelectorView.jsx";
import { parties } from "../products/partiesModel.js";
import { VOTE_OPTIONS, getConstituencies } from "../products/utilitiesModel.js";


// "Partiet" för ledamöter utan parti, i partifiltret
const WILD_MEMBERS = { code: "-", name: "Politiska vildar", chipText: "Politiska vildar", color: "#8f8f8f", textColor: "white" };

export const TimelinePresenter = observer(
  function TimelinePresenter(props){
    // calendarMonth: månaden som visas i kalendern ("2026-12"), eller null = kalendern är stängd
    const [calendarMonth, setCalendarMonth] = useState(null);
    const calendarRef = useRef(null);
    const calendarOpen = calendarMonth !== null;
    useEffect(closeCalendarOutsideACB, [calendarOpen]);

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

    // Politiska vildar (parti "-" i voteringen) går också att filtrera på, men bara när
    // det finns några i voteringen som visas
    const hasWildMembers = (props.model.currentDoc?.ledamoter || []).some(member => member.parti === "-");
    const filterParties = hasWildMembers ? [...parties, WILD_MEMBERS] : parties;


    return (
      <div className="homeControls">
        <TimelineView
          selected={dates.length > 0 ? props.model.selectedDate : null}
          previous={previous}
          next={next}
          onPreviousACB={onPreviousACB}
          onNextACB={onNextACB}
          calendarOpen={calendarOpen}
          calendarRef={calendarRef}
          onToggleCalendarACB={onToggleCalendarACB}>
          {calendarOpen && (
            <MonthCalendarView
              month={calendarMonth}
              votingDates={dates}
              selectedDate={props.model.selectedDate}
              hasPreviousMonth={calendarMonth > dates[0].slice(0, 7)}
              hasNextMonth={calendarMonth < dates[dates.length - 1].slice(0, 7)}
              onPreviousMonthACB={onPreviousMonthACB}
              onNextMonthACB={onNextMonthACB}
              onSelectDateACB={onSelectDateACB}/>
          )}
        </TimelineView>
        <VotingSelectorView
          parties={filterParties}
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
      setCalendarMonth(null);
    }

    // Kalendern öppnas alltid på det valda datumets månad
    function onToggleCalendarACB(){
      setCalendarMonth(calendarOpen ? null : props.model.selectedDate.slice(0, 7));
    }
    function onPreviousMonthACB(){
      setCalendarMonth(moveMonth(calendarMonth, -1));
    }
    function onNextMonthACB(){
      setCalendarMonth(moveMonth(calendarMonth, 1));
    }

    // Stänger kalendern vid klick utanför den eller med Escape
    function closeCalendarOutsideACB(){
      if (!calendarOpen) return undefined;

      function pointerDownACB(event){
        if (!calendarRef.current?.contains(event.target)) setCalendarMonth(null);
      }
      function keyDownACB(event){
        if (event.key === "Escape") setCalendarMonth(null);
      }
      document.addEventListener("pointerdown", pointerDownACB);
      document.addEventListener("keydown", keyDownACB);
      return function stopListeningACB(){
        document.removeEventListener("pointerdown", pointerDownACB);
        document.removeEventListener("keydown", keyDownACB);
      };
    }
  }
);

// "2026-12" och 1 ger "2027-01"
function moveMonth(month, steps){
  const [year, number] = month.split("-").map(Number);
  const date = new Date(year, number - 1 + steps, 1);
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
}
