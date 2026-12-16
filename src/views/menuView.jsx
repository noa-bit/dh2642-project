
function MenuView(props) {
  function homeClickACB() {
    props.onNavigateACB("/");
  }

  function partyClickACB() {
    props.onNavigateACB("/party");
  }

  function loginClickACB() {
    props.onLoginACB();
  }

  function buttonClass(path) {
    const active = path === "/"
      ? props.currentPath === "/"
      : props.currentPath.startsWith(path);

    if (active) {
      return "menuButtons menuButtonActive";
    }
    return "menuButtons";
  }


  return (
    <div className="menuFrame">
      <div className="menuButtonGroup">
        <button onClick={homeClickACB} className={buttonClass("/")}>
          Hem
        </button>
        <button onClick={partyClickACB} className={buttonClass("/party")}>
          Parti
        </button>
        {/* Sökfältet (SearchPresenter, skickas in som children från menuPresenter.jsx) */}
        {props.children}
      </div>

      {/* Loggan leder alltid till startsidan */}
      <button className="menuLogo" onClick={homeClickACB} aria-label="Till startsidan">
        <img className="menuImage" src="/logo.svg" alt="" />
      </button>

      <div className="menuRightGroup">
        <button
          onClick={loginClickACB}
          className={buttonClass("/login")}
        >
          { !props.loggedIn ? "Logga in" : "Inloggad" }
        </button>
      </div>
    </div>
  );
}

export { MenuView };
