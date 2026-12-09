import { observer } from "mobx-react-lite";
import { TimelineView } from "../views/timelineView.jsx";
import { VotingsThisDayView } from "../views/votingsThisDayView.jsx";
import { testTimelineEvents } from "../products/testTimelineData.js";

function todayAsString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}

// Veckonummer enligt ISO 8601 (som i svenska kalendrar: veckan börjar på måndag,
// vecka 1 är veckan med årets första torsdag)
function weekNumber(dateString) {
  const date = new Date(dateString + "T12:00:00");
  const dayOfWeek = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - dayOfWeek + 3);
  const firstThursday = new Date(date.getFullYear(), 0, 4, 12);
  const firstThursdayDay = (firstThursday.getDay() + 6) % 7;
  firstThursday.setDate(firstThursday.getDate() - firstThursdayDay + 3);
  return 1 + Math.round((date - firstThursday) / (7 * 24 * 60 * 60 * 1000));
}

export const TimelinePresenter = observer(
  function TimelinePresenter(props){
    const today = todayAsString();
    //const [selectedDate, setSelectedDate] = useState(today);

    // Alla datum i tidslinjen (testdatumen + dagens datum), sorterade och utan dubletter
    //const dates = [...new Set([today, ...testTimelineEvents.map(getDateACB)])].sort();
    
    const dates = [...new Set([...props.model.votingDocsArr.map(getDateACB)])].sort();
    
    // To get the documents for the selected day. 
    const votingDocsOnSelectedDay = [...new Set([...props.model.votingDocsArr])].filter(isSelectedDate);

    function isSelectedDate(votingDoc){
      return votingDoc.datum === props.model.selectedDate;
    }


    const index = dates.indexOf(props.model.selectedDate);
    const previous = (index > 0) ? dates[index - 1] : null;
    const next = (index < dates.length - 1) ? dates[index + 1] : null;

    return (
      <div>
        <TimelineView
          previous={previous}
          selected={props.model.selectedDate}
          week={weekNumber(props.model.selectedDate)}
          next={next}
          width={props.width}
          onPreviousACB={onPreviousACB}
          onNextACB={onNextACB}
          onSelectDateACB={onSelectDateACB}/>
        <VotingsThisDayView
          width={props.width}
          currentDoc={props.model.currentDoc}
          votingDocsOnSelectedDay={votingDocsOnSelectedDay} 
          onChooseDocumentACB={onChooseDocumentACB}
         />
      </div>
      
    );
    function onChooseDocumentACB(id){
      console.log(id);
      props.model.searchForDocument(id);
    }

    function getDateACB(element){
      return element.datum;
    }
    function onPreviousACB(){
      if (previous) props.modelsetSelectedDate(previous);
    }
    function onNextACB(){
      if (next) props.model.setSelectedDate(next);
    }
    function onSelectDateACB(date){
      props.model.setSelectedDate(date);
    }
  }
);
