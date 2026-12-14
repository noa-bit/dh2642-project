// Datumrubriken ovanför röstkartan: "‹ 14 december 2026 ›".
// Pilarna byter till föregående/nästa datum som har voteringar. På senaste
// (eller äldsta) datumet är pilen grå och går inte att klicka.
// Klick på datumet öppnar månadskalendern (props.children) under rubriken.

// Rubriken är alltid lika bred som det bredaste datumet (september är den längsta
// månaden och 0 den bredaste siffran), så att pilarna står still när datumet byts.
const WIDEST_DATE = "2020-09-30";

export function TimelineView(props){
    return (
      <div className="dateHeader" ref={props.calendarRef}>
        <button
          className="dateHeaderArrow"
          onClick={props.onPreviousACB}
          disabled={!props.previous}
          aria-label="Föregående datum">
          <svg viewBox="0 0 10 16" aria-hidden="true"><polyline points="8,2 2,8 8,14"/></svg>
        </button>

        <h2>
          <span className="dateHeaderWidest" aria-hidden="true">{formatDate(WIDEST_DATE)}</span>
          {props.selected ? (
            <button
              type="button"
              className="dateHeaderButton"
              aria-haspopup="dialog"
              aria-expanded={props.calendarOpen}
              onClick={props.onToggleCalendarACB}>
              {formatDate(props.selected)}
            </button>
          ) : <span>Hämtar datum...</span>}
        </h2>

        <button
          className="dateHeaderArrow"
          onClick={props.onNextACB}
          disabled={!props.next}
          aria-label="Nästa datum">
          <svg viewBox="0 0 10 16" aria-hidden="true"><polyline points="2,2 8,8 2,14"/></svg>
        </button>

        {props.children}
      </div>
    );
}

export function formatDate(dateString){
  return new Date(dateString + "T12:00:00").toLocaleDateString("sv-SE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
