import { useState, useEffect } from "react";
import { CalendarView } from "../views/calendarView.jsx";

export function CalendarPresenter(props) {
  const today = new Date();
  const todayString = formatDate(today);

  const [isOpen, setIsOpen] = useState(false);
  const [displayDate, setDisplayDate] = useState(
    props.selectedDate
      ? new Date(props.selectedDate + "T12:00:00")
      : today
  );
  useEffect(() => {
  if (props.selectedDate) {
    setDisplayDate(new Date(props.selectedDate + "T12:00:00"));
    }
    }, [props.selectedDate]);

  function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function previousMonthACB() {
    setDisplayDate(
      new Date(
        displayDate.getFullYear(),
        displayDate.getMonth() - 1,
        1
      )
    );
  }

  function nextMonthACB() {
    setDisplayDate(
      new Date(
        displayDate.getFullYear(),
        displayDate.getMonth() + 1,
        1
      )
    );
  }

  function selectDateACB(date) {
    props.onSelectDateACB(date);
    setDisplayDate(new Date(date + "T12:00:00"));
    setIsOpen(false);
  }

  return (
    <div className="calendarContainer">
      <button
        className="calendarToggle"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span aria-hidden="true">▦</span>
        Kalender
      </button>

      {isOpen && (
        <CalendarView
        displayDate={displayDate}
        selectedDate={props.selectedDate}
        today={todayString}
        availableDates={props.availableDates}
        onPreviousMonthACB={previousMonthACB}
        onNextMonthACB={nextMonthACB}
        onSelectDateACB={selectDateACB}
        />
      )}
    </div>
  );
}
