import { portraitErrorACB } from "./portraitFallback.js";
import { LoadingView } from "./loadingView.jsx";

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
        <h1>{props.showsAllParties ? selectedParty.name : selectedParty.name + " (" + selectedParty.code + ")"}</h1>
        <p>{selectedParty.description}</p>
        {selectedParty.website ? (
          <a className="party-website-link" href={selectedParty.website} target="_blank" rel="noopener noreferrer">
            Läs mer på {selectedParty.website.replace(/^https?:\/\/(www\.)?/, "")}
          </a>
        ) : (
          // Tom rad med samma höjd, så att sidan inte hoppar när man byter till "Alla partier"
          <span className="party-website-link party-website-placeholder" aria-hidden="true">&nbsp;</span>
        )}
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
          <LoadingView small/>
        )}
      </section>

      <section className="party-section party-members-section">
        <div className="party-members-header">
          <h2 className="party-section-title">
            <span className="party-count">{props.memberCount}</span>
            Ledamöter
          </h2>

          {renderSortDropdown()}
        </div>

        {props.memberCount > 0 ? (
          <div className="party-members-grid">
            {leaders.map(leader => renderMemberCB(leader.person, leader.role))}
            {members.map(member => renderMemberCB(member, null))}
          </div>
        ) : (
          <LoadingView small/>
        )}
        
        {!props.minPagesShown &&  
          <button
            className="party-show-more"
            onClick={props.onShowLessACB}>
          visa mindre
          <span className="party-show-less-arrow" aria-hidden="true" />
         </button>
        }

        {props.hasMoreMembers && (
          <button
            className="party-show-more"
            onClick={props.onShowMoreACB}
          >
            visa mer
            <span className="party-show-more-arrow" aria-hidden="true" />
          </button>
        )}
        
        
      </section>
    </div>
  );

  // Rullgardin (samma stil som filtren på startsidan) för vad som sorteras på,
  // och knappen "Ordning" som vänder ordningen (↓ högst först, ↑ lägst först)
  function renderSortDropdown() {
    const options = props.sortOptions || [];
    const chosen = options.find(option => option.key === props.sortKey);
    const directionText = props.sortAscending ? "Lägst först" : "Högst först";

    return (
      <div className="party-sort">
        <label className="votingDropdown">
          <span>{chosen?.label}</span>
          <span className="votingDropdownArrow" aria-hidden="true"/>
          <select
            aria-label="Sortera ledamöter"
            value={props.sortKey}
            onChange={event => props.onSortACB(event.target.value)}
          >
            {options.map(option => (
              <option key={option.key} value={option.key}>{option.label}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="votingDropdown party-sort-direction"
          title={directionText + ", klicka för att vända"}
          aria-label={"Ordning: " + directionText.toLowerCase() + ", vänd ordningen"}
          onClick={props.onToggleSortDirectionACB}
        >
          Ordning
          <span className={"votingDropdownArrow party-sort-arrow" + (props.sortAscending ? " up" : "")} aria-hidden="true"/>
        </button>
      </div>
    );
  }

  function renderPartyLogoCB(party) {
    const active = party.code === selectedParty.code;
    const isAll = party.code === "alla";
    const classes = ["party-logo", isAll ? "all-parties" : "", active ? "active" : ""].filter(Boolean).join(" ");

    return (
      <button
        key={party.code}
        title={party.name}
        aria-label={party.name}
        aria-current={active ? "page" : undefined}
        className={classes}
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
      // Klickbar: öppnar voteringen i röstkartan (article med knapproll, eftersom
      // kortet innehåller rubrik och stycken som inte får ligga i en <button>)
      <article
        key={voting.votering_id}
        className="party-voting-card"
        role="button"
        tabIndex={0}
        aria-label={"Visa " + voting.beteckning + " förslagspunkt " + voting.punkt + " i röstkartan"}
        onClick={() => props.onChooseVotingACB(voting)}
        onKeyDown={event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            props.onChooseVotingACB(voting);
          }
        }}>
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

  // Partiets logga och förkortning (på sidan för alla partier)
  function renderMemberParty(code) {
    const party = props.parties.find(party => party.code === code && party.code !== "alla");
    if (!party) return <span className="party-member-party">{code === "-" ? "Politisk vilde" : code}</span>;

    return (
      <span className="party-member-party">
        <img
          className="party-member-party-logo"
          src={party.logo}
          alt=""
          style={{ backgroundColor: party.color }}
          onError={event => { event.currentTarget.style.display = "none"; }}
        />
        {party.code}
      </span>
    );
  }

  // leaderRole: "Partiledare"/"Språkrör" för stora kort, annars null
  function renderMemberCB(person, leaderRole) {
    const isLeader = Boolean(leaderRole);
    const name = `${person.tilltalsnamn} ${person.efternamn}`;
    const image = isLeader
      ? person.bild_url_max || person.bild_url_192
      : person.bild_url_192;
    const detail = props.getMemberDetail?.(person);

    return (
      <button
        key={person.intressent_id}
        className={isLeader ? "party-member-card leader" : "party-member-card"}
        onClick={() => props.onChooseMemberACB(person.intressent_id)}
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
        {props.showsAllParties && renderMemberParty(person.parti)}
        {detail && <span className="party-member-detail">{detail}</span>}
      </button>
    );
  }
}

export { PartyView };
