
function RepView(props) {
  const person = props.person;
  const personInfo = props.personInfo;

  function isPartyLeader(person) {
    const assignments = person.personuppdrag?.uppdrag || [];
    const today = new Date().toISOString().slice(0, 10);

    return assignments.some(uppdrag =>
      uppdrag.typ === "partiuppdrag" &&
      uppdrag.roll_kod === "Partiledare" &&
      (!uppdrag.tom || uppdrag.tom.slice(0, 10) >= today) &&
      (!uppdrag.from || uppdrag.from.slice(0, 10) <= today)
    );
  }

  // Visa lista över alla nuvarande riksdagsledamöter
  if (!props.personId) {
    const people = [...(props.people || [])].sort((a, b) => {
      // Partiledare först
      if (isPartyLeader(a) && !isPartyLeader(b)) return -1;
      if (!isPartyLeader(a) && isPartyLeader(b)) return 1;

      return (a.efternamn || "").localeCompare(
        b.efternamn || "",
        "sv"
      );
    });

    return (
      <div className="rep-view">
        <h1>Riksdagens ledamöter</h1>

        {people.length === 0 ? (
          <p>Hämtar ledamöter...</p>
        ) : (
          <div className="rep-grid">
            {people.map(person => {
              const leader = isPartyLeader(person);

              return (
                <button
                  key={person.intressent_id}
                  className={
                    leader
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

                    {leader && (
                      <span className="leader-label">
                        Partiledare
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Visa individuell ledamot
  if (!person || !person.intressent_id) {
    return (
      <div className="rep-view">
        <h1>Ledamot</h1>
        <p>Hämtar ledamot eller hittar ingen ledamot.</p>
        <p>Person-ID: {props.personId}</p>
      </div>
    );
  }

  return (
    <div className="rep-view">
      <h1>Ledamot</h1>

      <div className="rep-profile">
        {person.bild_url_192 && (
          <img
            src={person.bild_url_192}
            alt={`Porträtt av ${person.tilltalsnamn} ${person.efternamn}`}
            className="rep-profile-image"
          />
        )}

        <div className="rep-profile-info">
          <h2>
            {person.tilltalsnamn} {person.efternamn}
          </h2>

          <p><strong>Parti:</strong> {person.parti || "Uppgift saknas"}</p>
          <p><strong>Valkrets:</strong> {person.valkrets || "Uppgift saknas"}</p>
        </div>
      </div>

      <section className="rep-details">
        <h2>Personlig information</h2>

        <p>
          <strong>Ålder:</strong>{" "}
          {personInfo?.age || "Uppgift saknas"}
        </p>

        <p>
          <strong>Kön:</strong>{" "}
          {personInfo?.gender || "Uppgift saknas"}
        </p>

        <p>
          <strong>Tid i riksdagen:</strong>{" "}
          {personInfo?.timeInParliament || "Uppgift saknas"}
        </p>
      </section>

      <section className="rep-details">
        <h2>Politiska uppdrag</h2>

        {personInfo?.assignments?.length > 0 ? (
          <ul className="rep-assignment-list">
            {personInfo.assignments.map((assignment, index) => (
              <li key={index}>
                <strong>{assignment.role}</strong>

                {assignment.organization && (
                  <span> – {assignment.organization}</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p>Inga ytterligare aktiva uppdrag hittades.</p>
        )}
      </section>
    </div>
  );
}

export { RepView };
