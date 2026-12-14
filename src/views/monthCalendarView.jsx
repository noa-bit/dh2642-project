import { formatDate } from "./timelineView.jsx";

const WEEKDAYS = ["mån", "tis", "ons", "tor", "fre", "lör", "sön"];

// Månadskalendern som öppnas under datumrubriken. Dagar med voteringar har en
// punkt och går att välja, övriga dagar är grå.
// props.month är månaden som visas ("2026-12"), props.votingDates alla datum med voteringar
export function MonthCalendarView(props){
  const [year, month] = props.month.split("-").map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  // Tomma rutor före den 1:a (veckan börjar på måndag, getDay() ger söndag = 0)
  const emptyDays = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="monthCalendar" role="dialog" aria-label="Välj datum">
      <div className="monthCalendarHeader">
        <button
          type="button"
          className="dateHeaderArrow"
          onClick={props.onPreviousMonthACB}
          disabled={!props.hasPreviousMonth}
          aria-label="Föregående månad">
          <svg viewBox="0 0 10 16" aria-hidden="true"><polyline points="8,2 2,8 8,14"/></svg>
        </button>
        <strong aria-live="polite">{formatMonth()}</strong>
        <button
          type="button"
          className="dateHeaderArrow"
          onClick={props.onNextMonthACB}
          disabled={!props.hasNextMonth}
          aria-label="Nästa månad">
          <svg viewBox="0 0 10 16" aria-hidden="true"><polyline points="2,2 8,8 2,14"/></svg>
        </button>
      </div>

      <div className="monthCalendarGrid">
        {WEEKDAYS.map(name => <span key={name} className="monthCalendarWeekday" aria-hidden="true">{name}</span>)}
        {days.map(renderDay)}
      </div>
    </div>
  );

  function renderDay(day){
    const date = props.month + "-" + String(day).padStart(2, "0");
    const hasVoting = props.votingDates.includes(date);
    const isSelected = date === props.selectedDate;

    function selectDateACB(){
      props.onSelectDateACB(date);
    }

    return (
      <button
        key={date}
        type="button"
        className={"monthCalendarDay" + (isSelected ? " selected" : "")}
        style={day === 1 ? { gridColumnStart: emptyDays + 1 } : undefined}
        disabled={!hasVoting}
        aria-current={isSelected ? "date" : undefined}
        aria-label={formatDate(date) + (hasVoting ? ", har omröstning" : "")}
        onClick={selectDateACB}>
        {day}
        {hasVoting && <span className="monthCalendarDot" aria-hidden="true"/>}
      </button>
    );
  }

  function formatMonth(){
    return new Date(year, month - 1, 1).toLocaleDateString("sv-SE", { month: "long", year: "numeric" });
  }
}
