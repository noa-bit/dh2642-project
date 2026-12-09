function MenuView(props) {
  function homeClickACB() {
    props.onNavigateACB("/");
  }

  function partyClickACB() {
    props.onNavigateACB("/party");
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
        <button onClick={homeClickACB} className={buttonClass("/")}>Home</button>
        <button onClick={partyClickACB} className={buttonClass("/party")}>Party</button>
      </div>
      <img className="menuImage" src="/logo.svg" alt="Logotyp" />
    </div>
  );
}

export { MenuView };