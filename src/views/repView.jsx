function RepView(props) {
  const person = props.person;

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