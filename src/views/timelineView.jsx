export function TimelineView(props){
    return (
      <div className="timeline">
        <div className="timelineWeek">vecka {props.week}</div>

        <div
          className="timelineRow"
          style={props.width ? { width: props.width + "px" } : undefined}>
          {/* Saknas ett datum flyttas pilen in i den tomma platsen (se getBox),
              så att den ligger lika nära rutan som på andra sidan */}
          {props.previous ? previousArrow() : <span className="timelineArrowSpacer"/>}

          <div className="timelineTrack">
            {getBox(props.previous, false, "previous")}
            {getBox(props.selected, true)}
            {getBox(props.next, false, "next")}
          </div>

          {props.next ? nextArrow() : <span className="timelineArrowSpacer"/>}
        </div>
      </div>
    );

    function previousArrow(){
      return (
        <button
          className="timelineArrow"
          onClick={props.onPreviousACB}
          disabled={!props.previous}
          aria-label="Föregående datum">
          <svg viewBox="0 0 10 16" aria-hidden="true"><polyline points="8,2 2,8 8,14"/></svg>
        </button>
      );
    }

    function nextArrow(){
      return (
        <button
          className="timelineArrow"
          onClick={props.onNextACB}
          disabled={!props.next}
          aria-label="Nästa datum">
          <svg viewBox="0 0 10 16" aria-hidden="true"><polyline points="2,2 8,8 2,14"/></svg>
        </button>
      );
    }

    function getBox(date, isSelected, side){
      if (!date) {
        return (
          // Senaste datumet: ingen pil åt höger. Äldsta datumet: pilen åt
          // vänster ligger kvar (grå) bredvid rutan.
          <div className={"timelineEmpty " + side}>
            {side === "previous" && previousArrow()}
          </div>
        );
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
