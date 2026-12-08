
function RepView(props) {
  const person = props.person;

  // Visa lista över alla nuvarande riksdagsledamöter
  if (!props.personId) {
    const people = [...(props.people || [])].sort((a, b) =>
      (a.efternamn || "").localeCompare(b.efternamn || "", "sv")
    );

    return (
      <div className="rep-view">
        <h1>Riksdagens ledamöter</h1>

        {people.length === 0 ? (
          <p>Hämtar ledamöter...</p>
        ) : (
          <div className="rep-grid">
            {people.map(person => (
              <button
                key={person.intressent_id}
                className={
                  person.personuppdrag?.uppdrag?.some(uppdrag =>
                    uppdrag.typ === "partiuppdrag" &&
                    uppdrag.roll_kod === "Partiledare" &&
                    (!uppdrag.tom ||
                      uppdrag.tom.slice(0, 10) >= new Date().toISOString().slice(0, 10)) &&
                    (!uppdrag.from ||
                      uppdrag.from.slice(0, 10) <= new Date().toISOString().slice(0, 10))
                  )
                    ? "rep-card leader-card"
                    : "rep-card"
                }
                onClick={() =>
                  window.location.hash =
                    `/rep/${encodeURIComponent(person.intressent_id)}`
                }
              >
                {person.bild_url_192 ? (
                  <img
                    src={person.bild_url_192}
                    alt={`Porträtt av ${person.tilltalsnamn} ${person.efternamn}`}
                    className="rep-card-image"
                  />
                ) : (
                  <div className="rep-card-no-image">
                    Ingen bild
                  </div>
                )}

                <div className="rep-card-info">
                  <strong>
                    {person.tilltalsnamn} {person.efternamn}
                  </strong>
                  <span>{person.parti}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Visa individuell ledamot
  if (!person || !person.intressent_id) {
    return (
      <div>
        <h1>Rep View</h1>
        <p>Hämtar ledamot eller hittar ingen ledamot.</p>
        <p>Person-ID: {props.personId}</p>
      </div>
    );
  }

  return (
    <div className="rep-view">
      <h1>Rep View</h1>

      <h2>
        {person.tilltalsnamn} {person.efternamn}
      </h2>

      <p>Parti: {person.parti}</p>
      <p>Valkrets: {person.valkrets}</p>

      {person.bild_url_192 && (
        <img
          src={person.bild_url_192}
          alt={`Porträtt av ${person.tilltalsnamn} ${person.efternamn}`}
        />
      )}
    </div>
  );
}

export { RepView };
