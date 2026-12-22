import { useLayoutEffect, useRef, useState } from "react";
import { portraitErrorACB } from "./portraitFallbackView.js";
import { LoadingView } from "./loadingView.jsx";

function RepView(props) {
  const person = props.person;
  const party = props.party;
  const info = props.personInfo;

  function backdropClickACB(event) {
    // Stäng bara om man klickar utanför rutan
    if (event.target === event.currentTarget) props.onCloseACB();
  }

  return (
    <div className="rep-overlay" onClick={backdropClickACB}>
      <div
        className="rep-modal"
        role="dialog"
        aria-modal="true"
        aria-label={person ? `${person.tilltalsnamn} ${person.efternamn}` : "Ledamot"}
        style={{ "--party-color": party?.color || "var(--text-color)", "--party-text": party?.textColor || "white" }}
      >
        <div className="rep-modal-inner">
          <button
            className="rep-close"
            onClick={props.onCloseACB}
            aria-label="Stäng"
            autoFocus
          >
            ×
          </button>

          {person ? renderPerson() : <LoadingView small/>}
        </div>
      </div>
    </div>
  );

  function renderVotes() {
    return renderVotesSection(props.voteStats, props.onOpenRepACB);
  }

  function renderPerson() {
    const name = `${person.tilltalsnamn} ${person.efternamn}`;
    const image = person.bild_url_max || person.bild_url_192;

    return (
      <div className="rep-modal-content">
        {image ? (
          <div className="rep-modal-image-wrap" key={person.intressent_id}>
            <img
              className="rep-modal-image"
              src={image}
              alt={`Porträtt av ${name}`}
              onError={portraitErrorACB(person.bild_url_192)}
            />
            <div className="rep-modal-image rep-modal-no-image" style={{ display: "none" }}>
              Ingen bild
            </div>
          </div>
        ) : (
          <div className="rep-modal-image rep-modal-no-image">Ingen bild</div>
        )}

        <div className="rep-modal-info">
          <div className="rep-modal-name">
            {party && (
              <span className="rep-modal-party-logo">
                <span>{party.code}</span>
                <img
                  key={party.code}
                  src={party.squareLogo}
                  alt=""
                  onError={event => { event.currentTarget.style.display = "none"; }}
                />
              </span>
            )}
            <h2>{name}</h2>
          </div>

          <div className="rep-modal-tags">
            <span className="rep-tag">
              <strong>{info.roleTitle}</strong>
            </span>
            <span className="rep-tag">
              <strong>Valkrets:</strong> {person.valkrets || "Uppgift saknas"}
            </span>
          </div>

          <div className="rep-modal-boxes">
            <section className="rep-box rep-assignments-box">
              <h3>Politiska uppdrag</h3>
              {info.assignments.length > 0 ? (
                <ul className="rep-assignments">
                  {info.assignments.map((assignment, index) => (
                    <li key={index}>
                      <strong>{assignment.role}</strong>
                      {assignment.organization && ` - ${assignment.organization}`}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Inga aktiva uppdrag.</p>
              )}
            </section>

            {renderVotes()}

            <section className="rep-box">
              <h3>Personlig information</h3>
              <p><strong>Ålder:</strong> {info.age || "Uppgift saknas"}</p>
              <p><strong>Kön:</strong> {info.gender || "Uppgift saknas"}</p>
              <p><strong>Tid i riksdagen:</strong> {info.timeInParliament || "Uppgift saknas"}</p>
            </section>

          </div>
        </div>
      </div>
    );
  }
}

// Hur ledamoten har röstat sedan mandatperiodens start: fördelningen på Ja, Nej,
// Avstår och Frånvarande.
function renderVotesSection(stats, onOpenRepACB) {
  if (!stats) return null;

  const title = "Voteringar sedan mandatperiodens start (" + stats.startYear + ")";

  if (stats.status === "leave") {
    return (
      <section className="rep-box rep-votes">
        <h3>{title}</h3>
        <p className="rep-votes-leave">
          {stats.leave.intro}{" "}
          {stats.leave.substitute ? (
            <>
              {stats.leave.substitute.id ? (
                <button
                  type="button"
                  className="rep-link"
                  onClick={() => onOpenRepACB(stats.leave.substitute.id)}>
                  {stats.leave.substitute.name}
                </button>
              ) : stats.leave.substitute.name}
              {" "}är ersättare och röstar i stället.
            </>
          ) : "En ersättare röstar i stället."}
        </p>
      </section>
    );
  }

  if (stats.status === "loading") {
    return (
      <section className="rep-box rep-votes">
        <h3>{title}</h3>
        <p>Hämtar voteringar…</p>
      </section>
    );
  }

  if (stats.status === "error" || stats.total === 0) {
    return (
      <section className="rep-box rep-votes">
        <h3>{title}</h3>
        <p>{stats.status === "error" ? "Kunde inte hämta voteringarna." : "Inga voteringar under perioden."}</p>
      </section>
    );
  }

  const rows = [
    { label: "Ja", count: stats.ja, voteClass: "vote-yes" },
    { label: "Nej", count: stats.nej, voteClass: "vote-no" },
    { label: "Avstår", count: stats.avstar, voteClass: "vote-abstains" },
    { label: "Frånvarande", count: stats.franvarande, voteClass: "vote-absent" },
  ];

  return (
    <section className="rep-box rep-votes">
      <h3>{title}</h3>
      <VoteBreakdown rows={rows} total={stats.total}/>
    </section>
  );
}

// Stapeln med procenten i varje bit (vänsterställd) och antalet under. Får procenten
// inte plats i sin bit döljs den där och står i stället efter antalet under stapeln.
// Vilka som får plats mäts när stapeln ritas och när den ändrar bredd.
function VoteBreakdown(props) {
  const barRef = useRef(null);
  const [tooNarrow, setTooNarrow] = useState([]);

  useLayoutEffect(function measureLabelsACB() {
    const bar = barRef.current;
    if (!bar) return;

    function checkACB() {
      const narrow = [...bar.children]
        .filter(segment => segment.firstChild.offsetWidth > segment.clientWidth - 2 * LABEL_PADDING)
        .map(segment => segment.dataset.label);
      setTooNarrow(current => current.join() === narrow.join() ? current : narrow);
    }

    checkACB();
    const observer = new ResizeObserver(checkACB);
    observer.observe(bar);
    return function stopACB() { observer.disconnect(); };
  }, [props.total]);

  return (
    <>
      <div className="rep-vote-bar" ref={barRef}>
        {props.rows.filter(row => row.count > 0).map(row => (
          <span
            key={row.label}
            data-label={row.label}
            className={row.voteClass}
            style={{ width: (row.count / props.total * 100) + "%" }}
            title={row.label + " " + percent(row.count, props.total) + " %"}>
            <span className={tooNarrow.includes(row.label) ? "rep-vote-bar-text hidden" : "rep-vote-bar-text"}>
              {percent(row.count, props.total)} %
            </span>
          </span>
        ))}
      </div>
      <ul className="rep-vote-list">
        {props.rows.map(row => (
          <li key={row.label}>
            <span className={"party-voting-swatch " + row.voteClass}/>
            {row.label} {row.count.toLocaleString("sv-SE")}
            {tooNarrow.includes(row.label) && " (" + percent(row.count, props.total) + " %)"}
          </li>
        ))}
      </ul>
    </>
  );
}

// Luften till vänster och höger om procenten i stapeln (px, samma som i styles/repOverlay.css)
const LABEL_PADDING = 7;

function percent(part, total) {
  return Math.round(part / total * 100);
}

export { RepView };
