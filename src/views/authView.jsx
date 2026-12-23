
// Samma tunna pil som gilla/ogilla och filtren på startsidan
function renderArrow(direction) {
  return (
    <span
      className={"accountArrow " + direction}
      aria-hidden="true"
    />
  );
}

export function AuthView(props) {
  function renderItemCB(item) {
    return (
      <li key={item.id}>
        <button
          type="button"
          className="accountItem"
          onClick={() => props.onOpenVotingACB(item)}
        >
          {renderArrow(item.direction)}
          <span className="accountItemText">
            <span className="accountItemTitle">{item.title}</span>
            <span className="accountItemDetails">
              {[
                item.beteckning,
                item.beteckning && item.punkt
                  ? "förslagspunkt " + item.punkt
                  : "",
                item.date
              ].filter(Boolean).join(" · ")}
            </span>
          </span>
        </button>
      </li>
    );
  }

  function renderColumn(direction, label, items, emptyText) {
    return (
      <section className={"accountColumn " + direction}>
        <h2 className="accountColumnTitle">
          <span className="accountCount">
            {items ? items.length : "–"}
          </span>
          {label}
        </h2>

        {props.likesFailed
          ? <p className="accountMessage">Kunde inte hämta dina röster.</p>
          : !items
            ? <p className="accountMessage">Hämtar…</p>
            : items.length === 0
              ? <p className="accountMessage">{emptyText}</p>
              : <ul className="accountList">{items.map(renderItemCB)}</ul>}
      </section>
    );
  }

  if (props.user) {
    return (
      <div className="accountPage loggedIn">
        <header className="accountHeader">
          <h1>Mitt konto</h1>
          <p>Inloggad som {props.user.email}</p>
          <button
            type="button"
            className="accountLink"
            onClick={props.onLogoutACB}
          >
            Logga ut
          </button>
        </header>

        <div className="accountColumns">
          {renderColumn(
            "up",
            "Uppröstade",
            props.upVoted,
            "Du har inte röstat upp någon votering än."
          )}
          {renderColumn(
            "down",
            "Nedröstade",
            props.downVoted,
            "Du har inte röstat ner någon votering än."
          )}
        </div>
      </div>
    );
  }

  const registering = props.mode === "register";

  return (
    <div className="accountPage loggedOut">
      <div className="homeCard accountLogin">
        <div className="accountIntro">
          <h1>{registering ? "Skapa konto" : "Logga in"}</h1>
          <p>Med ett konto kan du:</p>
          <ul className="accountStats">
            <li>{renderArrow("up")}rösta upp voteringar du gillar</li>
            <li>{renderArrow("down")}rösta ner voteringar du ogillar</li>
          </ul>
          <p>Dina röster och inställningar sparas till nästa gång.</p>
        </div>

        <div className="authPanel">
          <form onSubmit={props.onSubmitACB}>
            <label htmlFor="authEmail">E-postadress</label>
            <input
              id="authEmail"
              type="email"
              value={props.email}
              onChange={props.onEmailChangeACB}
              required
            />

            <label htmlFor="authPassword">Lösenord</label>
            <input
              id="authPassword"
              type="password"
              value={props.password}
              onChange={props.onPasswordChangeACB}
              minLength={6}
              required
            />

            <button type="submit" disabled={props.loading}>
              {props.loading
                ? "Vänta..."
                : registering
                  ? "Skapa konto"
                  : "Logga in"}
            </button>
          </form>

          {props.error && (
            <p className="authError">{props.error}</p>
          )}

          {!registering && (
            <>
              <div className="authDivider">
                <span>eller</span>
              </div>

              <button
                type="button"
                className="googleLoginButton"
                onClick={props.onGoogleLoginACB}
                disabled={props.loading}
              >
                {props.loading
                  ? "Vänta..."
                  : "Fortsätt med Google"}
              </button>
            </>
          )}

          <button
            type="button"
            className="accountLink"
            onClick={props.onSwitchModeACB}
            disabled={props.loading}
          >
            {registering
              ? "Har du redan ett konto? Logga in"
              : "Inget konto? Skapa ett konto"}
          </button>
        </div>
      </div>
    </div>
  );
}
