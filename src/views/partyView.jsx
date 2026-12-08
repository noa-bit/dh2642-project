
function PartyView(props) {
  const selectedParty = props.selectedParty;
  const partyMembers = props.partyMembers || [];
  const latestVotings = props.latestVotings || [];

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
            <div key={voting.votering_id}>
              <h3>{voting.beteckning}</h3>
              <p>{voting.systemdatum}</p>
              <p>Ja: {voting.counts.Ja}</p>
              <p>Nej: {voting.counts.Nej}</p>
              <p>Avstår: {voting.counts["Avstår"]}</p>
              <p>Frånvarande: {voting.counts["Frånvarande"]}</p>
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
            {partyMembers.map(person => (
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
        ) : (
          <p>Inga ledamöter hittades för detta parti.</p>
        )}
      </section>
    </div>
  );
}

export { PartyView };
