import { portraitErrorACB } from "./portraitFallback.js";

function PartyView(props) {
  const selectedParty = props.selectedParty;
  const leaders = props.leaders || [];
  const members = props.members || [];
  const latestVotings = props.latestVotings || [];

  return (
    <div className="party-view" style={{ "--party-color": selectedParty.color, "--party-text": selectedParty.textColor }}>
      <nav className="party-navigation">
        {props.parties.map(renderPartyLogoCB)}
      </nav>

      <header className="party-header">
        <h1>{selectedParty.name} ({selectedParty.code})</h1>
        <p>{selectedParty.description}</p>
      </header>

      <section className="party-section">
        <h2 className="party-section-title">
          <span className="party-count">{latestVotings.length}</span>
          Senaste voteringar
        </h2>

        {latestVotings.length > 0 ? (
          <div className="party-votings">
            {latestVotings.map(renderVotingCB)}
          </div>
        ) : (
          <p className="party-empty">Hämtar voteringar...</p>
        )}
      </section>

      <section className="party-section party-members-section">
        {props.repOverlay}

        <h2 className="party-section-title">
          <span className="party-count">{props.memberCount}</span>
          Partimedlemmar
        </h2>

        {props.memberCount > 0 ? (
          <div className="party-members-grid">
            {leaders.map(leader => renderMemberCB(leader.person, leader.role))}
            {members.map(member => renderMemberCB(member, null))}
          </div>
        ) : (
          <p className="party-empty">Hämtar ledamöter...</p>
        )}

        {props.hasMoreMembers && (
          <button
            className="party-show-more"
            onClick={props.onShowMoreACB}
            data-keeps-rep-open
          >
            visa mer
            <span className="party-show-more-arrow" aria-hidden="true" />
          </button>
        )}
      </section>
    </div>
  );

  function renderPartyLogoCB(party) {
    const active = party.code === selectedParty.code;

    return (
      <button
        key={party.code}
        title={party.name}
        aria-label={party.name}
        aria-current={active ? "page" : undefined}
        className={active ? "party-logo active" : "party-logo"}
        style={{ "--logo-color": party.color, "--logo-text": party.textColor }}
        onClick={() => props.onChoosePartyACB(party.code)}
      >
        <span className="party-logo-fallback">{party.code}</span>
        <img
          src={party.logo}
          alt=""
          onError={event => { event.currentTarget.style.display = "none"; }}
        />
      </button>
    );
  }

  function renderVotingCB(voting) {
    return (
      <article key={voting.votering_id} className="party-voting-card">
        <span className="party-voting-date">{voting.systemdatum?.slice(0, 10)}</span>
        <h3>{voting.beteckning}</h3>
        <p className="party-voting-point">Förslagspunkt {voting.punkt}</p>
        <p className="party-voting-description">
          {voting.rubrik || "Hämtar beskrivning..."}
        </p>

        <ul className="party-voting-results">
          {renderResult("Ja", voting.counts.Ja, "vote-yes")}
          {renderResult("Nej", voting.counts.Nej, "vote-no")}
          {renderResult("Avstår", voting.counts["Avstår"], "vote-abstains")}
          {renderResult("Frånvarande", voting.counts["Frånvarande"], "vote-absent")}
        </ul>
      </article>
    );
  }

  function renderResult(label, count, voteClass) {
    return (
      <li>
        <span className={"party-voting-swatch " + voteClass} />
        {label} {count}
      </li>
    );
  }

  // leaderRole: "Partiledare"/"Språkrör" för stora kort, annars null
  function renderMemberCB(person, leaderRole) {
    const isLeader = Boolean(leaderRole);
    const name = `${person.tilltalsnamn} ${person.efternamn}`;
    const image = isLeader
      ? person.bild_url_max || person.bild_url_192
      : person.bild_url_192;

    return (
      <button
        key={person.intressent_id}
        className={isLeader ? "party-member-card leader" : "party-member-card"}
        data-keeps-rep-open
        onClick={event => props.onChooseMemberACB(person.intressent_id, event.currentTarget)}
      >
        {image ? (
          <>
            <img
              src={image}
              alt={`Porträtt av ${name}`}
              onError={portraitErrorACB(isLeader ? person.bild_url_192 : null)}
            />
            <div className="party-member-no-image" style={{ display: "none" }}>Ingen bild</div>
          </>
        ) : (
          <div className="party-member-no-image">Ingen bild</div>
        )}
        <strong>{name}</strong>
        {isLeader && <span>{leaderRole}</span>}
      </button>
    );
  }
}

export { PartyView };
