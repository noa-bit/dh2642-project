import { portraitErrorACB } from "./portraitFallback.js";

function RepView(props) {
  const person = props.person;
  const party = props.party;
  const info = props.personInfo;

  function backdropClickACB(event) {
    // Stäng bara om man klickar utanför rutan
    if (event.target === event.currentTarget) props.onCloseACB();
  }

  return (
    <div
      ref={props.overlayRef}
      className={
        props.inline
          ? (props.position ? "rep-overlay inline sized" : "rep-overlay inline")
          : "rep-overlay"
      }
      style={
        props.inline && props.position
          ? { top: props.position.top + "px", "--rows-height": props.position.height + "px" }
          : undefined
      }
      onClick={props.inline ? undefined : backdropClickACB}
    >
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

          {person ? renderPerson() : <p className="rep-loading">Hämtar ledamot...</p>}
        </div>
      </div>
    </div>
  );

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
              <strong>{info.role}</strong> för {party?.name || person.parti}
            </span>
            <span className="rep-tag">
              <strong>Valkrets:</strong> {person.valkrets || "Uppgift saknas"}
            </span>
          </div>

          <div className="rep-modal-boxes">
            <section className="rep-box">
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

export { RepView };
