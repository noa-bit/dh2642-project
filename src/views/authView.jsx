
export function AuthView(props) {
  if (props.user) {
    return (
      <div className="authPanel">
        <p>Inloggad som: {props.user.email}</p>
        <button onClick={props.onLogoutACB}>
          Logga ut
        </button>
      </div>
    );
  }

  return (
    <div className="authPanel">
      <h2>{props.mode === "register" ? "Skapa konto" : "Logga in"}</h2>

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
            : props.mode === "register"
              ? "Skapa konto"
              : "Logga in"}
        </button>
      </form>

      {props.error && (
        <p className="authError">{props.error}</p>
      )}

      <button
        type="button"
        className="authSwitch"
        onClick={props.onSwitchModeACB}
      >
        {props.mode === "register"
          ? "Har du redan ett konto? Logga in"
          : "Inget konto? Skapa ett konto"}
      </button>
    </div>
  );
}
