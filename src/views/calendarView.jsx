
import "/style.css";

const WEEKDAYS = ["Mån", "Tis", "Ons", "Tor", "Fre", "Lör", "Sön"];

export function CalendarView(props) {
  const year = props.displayDate.getFullYear();
  const month = props.displayDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Måndag = 0, söndag = 6
  const startingDay = (firstDay.getDay() + 6) % 7;

  const days = [
    ...Array(startingDay).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    )
  ];

  const monthName = firstDay.toLocaleDateString("sv-SE", {
    month: "long",
    year: "numeric"
  });

  function formatDate(day) {
    const monthString = String(month + 1).padStart(2, "0");
    const dayString = String(day).padStart(2, "0");

    return `${year}-${monthString}-${dayString}`;
  }

  return (
    <div className="calendar">
      <div className="calendarHeader">
        <button onClick={props.onPreviousMonthACB}>
          ‹
        </button>

        <h3>{monthName}</h3>

        <button onClick={props.onNextMonthACB}>
          ›
        </button>
      </div>

      <div className="calendarGrid">
        {WEEKDAYS.map(day => (
          <div className="calendarWeekday" key={day}>
            {day}
          </div>
        ))}

        {days.map((day, index) => (
          <button
            key={index}
            className={[
              "calendarDay",
              day && formatDate(day) === props.selectedDate
                ? "selected"
                : "",
              day && formatDate(day) === props.today
                ? "today"
                : ""
            ].join(" ")}
            disabled={!day || !props.availableDates.includes(formatDate(day))}
            onClick={() => props.onSelectDateACB(formatDate(day))}
          >
            {day || ""}
          </button>
        ))}
      </div>
    </div>
  );
}
