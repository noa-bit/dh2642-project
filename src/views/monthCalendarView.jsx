import { DayPicker } from "react-day-picker";
import { sv } from "react-day-picker/locale";
import "react-day-picker/style.css";

// Månadskalendern som öppnas under datumrubriken. Byggd med DayPicker från
// react-day-picker (en färdig komponent skriven av andra), anpassad med props:
//  - month / startMonth / endMonth: vilken månad som visas och hur långt man kan bläddra
//    (första och sista månaden med voteringar)
//  - selected: det valda datumet
//  - disabled: dagar utan voteringar går inte att välja
//  - modifiers + modifiersClassNames: dagar med voteringar får klassen "hasVoting" (en punkt)
//  - locale: svenska månads- och veckodagsnamn, veckan börjar på måndag
//  - components: samma tunna pilar som i datumrubriken
// Event: onSelect (man väljer en dag) och onMonthChange (man bläddrar månad).
// Stilen anpassas i styles/home.css (.monthCalendar .rdp-...).
//
// props.month är månaden som visas ("2026-12"), props.votingDates alla datum med
// voteringar ("2026-12-16") och props.selectedDate det valda datumet.
export function MonthCalendarView(props){
  const votingDates = new Set(props.votingDates);

  function hasVotingCB(date){
    return votingDates.has(toDateString(date));
  }

  function hasNoVotingCB(date){
    return !hasVotingCB(date);
  }

  // Klick på den redan valda dagen ger undefined: då händer ingenting
  function selectACB(date){
    if (date) props.onSelectDateACB(toDateString(date));
  }

  function monthChangeACB(date){
    props.onMonthChangeACB(toDateString(date).slice(0, 7));
  }

  return (
    <div className="monthCalendar" role="dialog" aria-label="Välj datum">
      <DayPicker
        mode="single"
        locale={sv}
        navLayout="around"
        month={toDate(props.month + "-01")}
        startMonth={toDate(props.firstMonth + "-01")}
        endMonth={toDate(props.lastMonth + "-01")}
        selected={props.selectedDate ? toDate(props.selectedDate) : undefined}
        disabled={hasNoVotingCB}
        modifiers={{ hasVoting: hasVotingCB }}
        modifiersClassNames={{ hasVoting: "hasVoting" }}
        components={{ Chevron: CalendarArrow }}
        onSelect={selectACB}
        onMonthChange={monthChangeACB}/>
    </div>
  );
}

// Pilarna för föregående/nästa månad: samma som i datumrubriken (timelineView.jsx)
function CalendarArrow(props){
  const points = props.orientation === "left" ? "8,2 2,8 8,14" : "2,2 8,8 2,14";
  return (
    <svg className="monthCalendarArrow" viewBox="0 0 10 16" aria-hidden="true">
      <polyline points={points}/>
    </svg>
  );
}

// "2026-12-16" -> Date (lokal tid, mitt på dagen så att tidszoner inte flyttar dagen)
function toDate(dateString){
  return new Date(dateString + "T12:00:00");
}

// Date -> "2026-12-16" (lokal tid)
function toDateString(date){
  return date.getFullYear() + "-" +
    String(date.getMonth() + 1).padStart(2, "0") + "-" +
    String(date.getDate()).padStart(2, "0");
}
