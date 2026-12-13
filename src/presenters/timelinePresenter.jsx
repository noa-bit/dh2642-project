import { observer } from "mobx-react-lite";
import { TimelineView } from "../views/timelineView.jsx";
import { VotingSelectorView } from "../views/votingSelectorView.jsx";
import { parties } from "../products/parties.js";
import { todayAsString } from "../products/utilities.js";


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
    //const today = todayAsString();
    //const [selectedDate, setSelectedDate] = useState(today);

    // Alla datum som har voteringar, sorterade och utan dubletter
    const dates = [...new Set([...props.model.votingDocsArr.map(getDateACB)])].sort();
    
    // Dagens frågor (betänkanden), var och en med sina förslagspunkter
    const questions = props.model.getQuestionsOnDate(props.model.selectedDate);
    const selectedQuestion =
      questions.find(question =>
        question.punkter.some(punkt => punkt.id === props.model.currentDocId)
      ) || questions[0] || null;


    const index = dates.indexOf(props.model.selectedDate);
    const previous = (index > 0) ? dates[index - 1] : null;
    const next = (index < dates.length - 1) ? dates[index + 1] : null;

    return (
      <div>
        <TimelineView
          previous={previous}
          selected={props.model.selectedDate}
          next={next}
          week={weekNumber(props.model.selectedDate)}
          width={props.width}
          onPreviousACB={onPreviousACB}
          onNextACB={onNextACB}
          onSelectDateACB={onSelectDateACB}/>
        <VotingSelectorView
          width={props.width}
          parties={parties}
          partyFilter={props.model.mapPartyFilter}
          questions={questions}
          selectedQuestion={selectedQuestion}
          selectedDocId={props.model.currentDocId}
          onPartyFilterACB={onPartyFilterACB}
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

    function onPartyFilterACB(partyCode){
      props.model.setMapPartyFilter(partyCode);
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
