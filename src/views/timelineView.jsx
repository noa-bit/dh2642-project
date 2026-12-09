import { CalendarPresenter } from "../presenters/calendarPresenter.jsx";

export function TimelineView(props){
    return (
      <div className="timeline">
        <div className="timelineWeek">vecka {props.week}</div>

        <div
          className="timelineRow"
          style={props.width ? { width: props.width + "px" } : undefined}>
          <button
            className="timelineArrow"
            onClick={props.onPreviousACB}
            disabled={!props.previous}
            aria-label="Föregående datum">
            <svg viewBox="0 0 10 16" aria-hidden="true"><polyline points="8,2 2,8 8,14"/></svg>
          </button>

          <div className="timelineTrack">
            {getBox(props.previous, false)}
            {getBox(props.selected, true)}
            {getBox(props.next, false)}
          </div>

          <button
            className="timelineArrow"
            onClick={props.onNextACB}
            disabled={!props.next}
            aria-label="Nästa datum">
            <svg viewBox="0 0 10 16" aria-hidden="true"><polyline points="2,2 8,8 2,14"/></svg>
          </button>

          <CalendarPresenter
            selectedDate={props.selected}
            availableDates={props.availableDates}
            onSelectDateACB={props.onSelectDateACB}
          />
        </div>
      </div>
    );

    function getBox(date, isSelected){
      if (!date) {
        return <div className="timelineBox timelineEmpty"/>;
      }
      return (
        <button
          className={isSelected ? "timelineBox timelineSelected" : "timelineBox"}
          aria-current={isSelected ? "date" : undefined}
          onClick={onBoxClickACB}>
          {formatDate(date)}
        </button>
      );

      function onBoxClickACB(){
        props.onSelectDateACB(date);
      }
    }

    function formatDate(dateString){
      return new Date(dateString + "T12:00:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
      });
    }
}
