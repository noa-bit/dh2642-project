export function DocSearchBarView(props) {
  function onSubmitACB(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const query = formData.get("query")?.toString().trim();

    if (query) {
      props.onSearchACB(query);
    }
  }

  return (
    <form onSubmit={onSubmitACB}>
      <label htmlFor="doc-search-input">Sök voteringar</label>
      <div>
        <input
          id="doc-search-input"
          name="query"
          type="search"
          placeholder="Sök efter votering"
        />
        <button type="submit">Sök</button>
      </div>
    </form>
  );
}
