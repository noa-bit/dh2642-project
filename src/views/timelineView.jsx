// Datumrubriken ovanför röstkartan: "‹ 14 december 2026 ›".
// Pilarna byter till föregående/nästa datum som har voteringar. På senaste
// (eller äldsta) datumet är pilen grå och går inte att klicka.
export function TimelineView(props){
    return (
      <div className="dateHeader">
        <button
          className="dateHeaderArrow"
          onClick={props.onPreviousACB}
          disabled={!props.previous}
          aria-label="Föregående datum">
          <svg viewBox="0 0 10 16" aria-hidden="true"><polyline points="8,2 2,8 8,14"/></svg>
        </button>

        <h2>{props.selected ? formatDate(props.selected) : "Hämtar datum..."}</h2>

        <button
          className="dateHeaderArrow"
          onClick={props.onNextACB}
          disabled={!props.next}
          aria-label="Nästa datum">
          <svg viewBox="0 0 10 16" aria-hidden="true"><polyline points="2,2 8,8 2,14"/></svg>
        </button>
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
