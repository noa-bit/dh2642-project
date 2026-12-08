
function PartyView(props) {
  const selectedParty = props.selectedParty;
  const partyMembers = props.partyMembers || [];
  const latestVotings = props.latestVotings || [];

  const today = new Date().toISOString().slice(0, 10);

  function isPartyLeader(person) {
    const assignments = person.personuppdrag?.uppdrag || [];

    return assignments.some(uppdrag =>
      uppdrag.typ === "partiuppdrag" &&
      uppdrag.roll_kod === "Partiledare" &&
      (!uppdrag.tom || uppdrag.tom.slice(0, 10) >= today) &&
      (!uppdrag.from || uppdrag.from.slice(0, 10) <= today)
    );
  }

  return (
    <div className="party-view">
      <h1>Riksdagens partier</h1>

      <div className="party-navigation">
        {props.parties.map(party => (
          <button
            key={party.code}
            onClick={() => props.onChoosePartyACB(party.code)}
            disabled={party.code === selectedParty.code}
            className={
              party.code === selectedParty.code
                ? "party-button active"
                : "party-button"
            }
          >
            {party.code}
          </button>
        ))}
      </div>

      <section className="party-information">
        <h2>{selectedParty.name}</h2>

        <p>
          Partiförkortning: <strong>{selectedParty.code}</strong>
        </p>

        <p>
          Antal ledamöter: <strong>{partyMembers.length}</strong>
        </p>

        <h2>Partiets tre senaste voteringar</h2>


          {latestVotings.length > 0 ? (
            latestVotings.map(voting => (
              <div
                key={voting.votering_id}
                className="latest-voting"
              >
                <h3>{voting.beteckning}</h3>

                <p className="voting-date">
                  {voting.systemdatum}
                </p>

                <p className="voting-description">
                  {voting.rubrik || "Hämtar dokumentbeskrivning..."}
                </p>

                <p>Förslagspunkt: {voting.punkt}</p>

                <div className="voting-results">
                  <p>Ja: {voting.counts.Ja}</p>
                  <p>Nej: {voting.counts.Nej}</p>
                  <p>Avstår: {voting.counts["Avstår"]}</p>
                  <p>Frånvarande: {voting.counts["Frånvarande"]}</p>
                </div>
              </div>
            ))
          ) : (
            <p>Inga voteringar hittades.</p>
          )}

      </section>

      <section className="party-members">
        <h2>{selectedParty.name}s ledamöter</h2>

        {partyMembers.length > 0 ? (
          <div className="rep-grid">
            {partyMembers.map(person => {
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
        ) : (
          <p>Inga ledamöter hittades för detta parti.</p>
        )}
      </section>
    </div>
  );
}

export { PartyView };
