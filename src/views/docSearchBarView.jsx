// Sökfältet i menyn: bara förstoringsglaset syns tills man hovrar över det,
// då fälls fältet ut åt höger (se .menuSearch i styles/search.css).
export function DocSearchBarView(props) {

  function onSubmitACB(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const query = formData.get("query")?.toString().trim();

    if (query) props.onSearchACB(query);
  }

  function iconClickACB(event) {
    const input = event.currentTarget.form.elements.query;
    props.onIconACB(input.value.trim());
  }

  function inputChangeACB(event) {
    // Tömmer man fältet (t.ex. med krysset) rensas sökningen
    if (!event.target.value) props.onSearchACB("");
  }

  return (
    <form className="menuSearchForm" role="search" onSubmit={onSubmitACB}>
      <button
        type="button"
        className="menuSearchIcon"
        aria-label={props.expanded ? "Sök" : "Öppna sökfältet"}
        aria-expanded={props.expanded}
        onClick={iconClickACB}>
        <svg viewBox="0 0 24 24" width="1.15em" height="1.15em" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2"/>
          <line x1="15.5" y1="15.5" x2="21" y2="21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
        </svg>
      </button>
      <input
        id="doc-search-input"
        name="query"
        type="search"
        placeholder="Sök voteringar"
        aria-label="Sök voteringar"
        autoComplete="off"
        tabIndex={props.expanded ? 0 : -1}
        defaultValue={props.query}
        onChange={inputChangeACB}
        onClick={props.onInputClickACB}
        onBlur={props.onBlurACB}
      />
    </form>
  );
}
