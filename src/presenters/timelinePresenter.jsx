
import { observer } from "mobx-react-lite";
import { TimelineView } from "../views/timelineView.jsx";
import { VotingsThisDayView } from "../views/votingsThisDayView.jsx";

// Veckonummer enligt ISO 8601
function weekNumber(dateString) {
  if (!dateString) return "";

  const date = new Date(dateString + "T12:00:00");
  const dayOfWeek = (date.getDay() + 6) % 7;

  date.setDate(date.getDate() - dayOfWeek + 3);

  const firstThursday = new Date(
    date.getFullYear(),
    0,
    4,
    12
  );

  const firstThursdayDay =
    (firstThursday.getDay() + 6) % 7;

  firstThursday.setDate(
    firstThursday.getDate() - firstThursdayDay + 3
  );

  return (
    1 +
    Math.round(
      (date - firstThursday) /
        (7 * 24 * 60 * 60 * 1000)
    )
  );
}

export const TimelinePresenter = observer(
  function TimelinePresenter(props) {
    const model = props.model;

console.log("Antal omröstningsprotokoll:", model.votingDocsArr?.length);
console.log("Första protokollet:", model.votingDocsArr?.[0]);
console.log("Valt datum:", model.selectedDate);

    // Alla datum i tidslinjen, sorterade utan dubletter
    const dates = [
      ...new Set(
        model.votingDocsArr
          .map(getDateACB)
          .filter(Boolean)
      )
    ].sort();

    // Protokoll för valt datum
    const votingDocsOnSelectedDay =
      model.votingDocsArr.filter(isSelectedDate);

    function isSelectedDate(votingDoc) {
      return votingDoc.datum === model.selectedDate;
    }

    const index = dates.indexOf(model.selectedDate);

    const previous =
      index > 0 ? dates[index - 1] : null;

    const next =
      index >= 0 && index < dates.length - 1
        ? dates[index + 1]
        : null;

    return (
      <div>
        <div className="timelineWithCalendar">
          <TimelineView
            previous={previous}
            selected={model.selectedDate}
            week={weekNumber(model.selectedDate)}
            next={next}
            width={props.width}
            availableDates={dates}
            onPreviousACB={onPreviousACB}
            onNextACB={onNextACB}
            onSelectDateACB={onSelectDateACB}
          />

        </div>

        <VotingsThisDayView
          width={props.width}
          currentDoc={model.currentDoc}
          votingDocsOnSelectedDay={votingDocsOnSelectedDay}
          onChooseDocumentACB={onChooseDocumentACB}
        />
      </div>
    );

    function onChooseDocumentACB(id) {
      model.searchForDocument(id);
    }

    function getDateACB(element) {
      return element.datum;
    }

    function onPreviousACB() {
      if (previous) {
        model.setSelectedDate(previous);
      }
    }

    function onNextACB() {
      if (next) {
        model.setSelectedDate(next);
      }
    }

    function onSelectDateACB(date) {
      model.setSelectedDate(date);
    }
  }
);
