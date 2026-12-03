import { OpenRepButton } from "./OpenRepButton.jsx";

function PartyView(props) {
  const selectedParty = props.selectedParty;
  const partyMembers = props.partyMembers || [];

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