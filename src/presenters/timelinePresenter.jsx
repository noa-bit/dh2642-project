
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

    const dates = [
      ...new Set(
        model.votingDocsArr
          .map(doc => doc.datum)
          .filter(Boolean)
      )
    ].sort();

    const selectedDate =
      model.selectedDate ||
      dates[dates.length - 1] ||
      "";

    // Filtrera efter utskott
    let filteredDocuments = model.votingDocsArr.filter(
      doc =>
        !model.selectedCommittee ||
        doc.organ === model.selectedCommittee
    );

    // Filtrera efter resultat
    if (model.selectedResult) {
      filteredDocuments = filteredDocuments.filter(
        doc =>
          documentHasResult(
            doc,
            model.selectedResult
          )
      );
    }

    // Visa endast protokoll från valt datum
    const votingDocsOnSelectedDay =
      filteredDocuments.filter(
        doc => doc.datum === selectedDate
      );

    const index = dates.indexOf(selectedDate);

    const previous =
      index > 0 ? dates[index - 1] : null;

    const next =
      index >= 0 && index < dates.length - 1
        ? dates[index + 1]
        : null;

    return (
      <div>
        <TimelineView
          previous={previous}
          selected={selectedDate}
          week={weekNumber(selectedDate)}
          next={next}
          width={props.width}
          onPreviousACB={onPreviousACB}
          onNextACB={onNextACB}
          onSelectDateACB={onSelectDateACB}
        />

        <VotingsThisDayView
          width={props.width}
          currentDoc={model.currentDoc}
          votingDocsOnSelectedDay={
            votingDocsOnSelectedDay
          }
          onChooseDocumentACB={onChooseDocumentACB}
        />
      </div>
    );

    function documentHasResult(doc, selectedResult) {
      const matchingVotes = model.votesArr.filter(
        vote =>
          vote.systemdatum?.slice(0, 10) === doc.datum &&
          vote.beteckning === doc.beteckning
      );

      const votings = Object.values(
        matchingVotes.reduce((result, vote) => {
          if (!vote.votering_id) {
            return result;
          }

          if (!result[vote.votering_id]) {
            result[vote.votering_id] = {
              ja: 0,
              nej: 0
            };
          }

          if (vote.rost === "Ja") {
            result[vote.votering_id].ja++;
          }

          if (vote.rost === "Nej") {
            result[vote.votering_id].nej++;
          }

          return result;
        }, {})
      );

      if (votings.length === 0) {
        return false;
      }

      // Ett matchande röstresultat räcker
      if (selectedResult === "ja") {
        return votings.some(
          voting => voting.ja > voting.nej
        );
      }

      if (selectedResult === "nej") {
        return votings.some(
          voting => voting.nej > voting.ja
        );
      }

      if (selectedResult === "lika") {
        return votings.some(
          voting => voting.ja === voting.nej
        );
      }

      return true;
    }

    function onChooseDocumentACB(id) {
      model.searchForDocument(id);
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
