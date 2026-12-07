
import { OpenRepButton } from "./OpenRepButton.jsx";

function PartyView(props) {
  const selectedParty = props.selectedParty;
  const partyMembers = props.partyMembers || [];
  const latestVotings = props.latestVotings || [];

  return (
    <div className="party-view">

      <h1>Riksdagens partier</h1>

      {/* Navigering mellan partier */}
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
            aria-current={
              party.code === selectedParty.code ? "page" : undefined
            }
          >
            {party.code}
          </button>
        ))}
      </div>

      {/* Information om valt parti */}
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
              <p>Datum: {voting.systemdatum}</p>
              <p>Avser: {voting.avser}</p>
              <p>Ja: {voting.counts.Ja}</p>
              <p>Nej: {voting.counts.Nej}</p>
              <p>Avstår: {voting.counts["Avstår"]}</p>
              <p>Frånvarande: {voting.counts["Frånvarande"]}</p>
              <p>Totalt antal röster: {voting.total}</p>
            </div>
          ))
        ) : (
          <p>Inga voteringar har hämtats ännu.</p>
        )}
      </section>

      {/* Lista över partiets ledamöter */}
      <section className="party-members">
        <h2>Partiets ledamöter</h2>

        {partyMembers.length > 0 ? (
          partyMembers.map(person => (
            <div
              key={person.intressent_id}
              className="party-member"
            >
              <span>
                {person.tilltalsnamn} {person.efternamn}
              </span>

              <OpenRepButton
                personId={person.intressent_id}
              />
            </div>
          ))
        ) : (
          <p>Inga ledamöter hittades för detta parti.</p>
        )}
      </section>

    </div>
  );
}

export { PartyView };
