function MenuView(props) {
  function homeClickACB() {
    props.onNavigateACB("/");
  }

  function repsClickACB() {
    props.onNavigateACB("/rep");
  }

  function partyClickACB() {
    props.onNavigateACB("/party");
  }

  function buttonClass(path) {
    if (props.currentPath === path) {
      return "menuButtons menuButtonActive";
    }
    return "menuButtons";
  }

  return (
    <div className="menuFrame">
      <div className="menuButtonGroup">
        <button onClick={homeClickACB} className={buttonClass("/")}>Home</button>
        <button onClick={repsClickACB} className={buttonClass("/rep")}>Reps</button>
        <button onClick={partyClickACB} className={buttonClass("/party")}>Party</button>
      </div>
      <img className="menuImage" src="/placeholder.svg" alt="Logotyp" />
    </div>
  );
}

export { MenuView };