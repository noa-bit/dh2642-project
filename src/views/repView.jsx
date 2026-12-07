
import { OpenRepButton } from "./OpenRepButton.jsx";

function RepView(props) {
  const person = props.person;

  // Visa listan över alla ledamöter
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
          <div className="rep-list">
            {people.map(person => (
              <div
                key={person.intressent_id}
                className="rep-list-item"
              >
                <span>
                  {person.tilltalsnamn} {person.efternamn}
                  {" – "}{person.parti}
                </span>

                <OpenRepButton
                  personId={person.intressent_id}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Visa en individuell ledamot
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
