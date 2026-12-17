// Gilla/ogilla voteringen: pil upp, poängen (gillar minus ogillar) och pil ner.
// Den pil man har valt får färg; ett nytt klick på den tar bort rösten.
// Går bara att använda inloggad: utloggad visar ett klick en ruta om att logga in.
export function UserLikeView(props) {
  const score = props.likesCount - props.dislikesCount;
  const title = !props.loggedIn ? "Logga in för att gilla eller ogilla" : undefined;

  return (
    <div className="userLike" title={props.loginPromptOpen ? undefined : title} ref={props.likeRef}>
      <button
        type="button"
        className={props.userHasLiked ? "userLikeArrow up chosen" : "userLikeArrow up"}
        onClick={props.onLikeClickACB}
        disabled={props.likeButtonsDisabled}
        aria-pressed={props.userHasLiked}
        aria-label={props.userHasLiked ? "Ta bort gilla" : "Gilla"}>
        {renderArrow()}
      </button>

      {/* Poängen är fet bara när man själv har röstat */}
      <span
        className={props.userHasLiked || props.userHasDisliked ? "userLikeScore voted" : "userLikeScore"}
        aria-label={props.likesCount + " gillar, " + props.dislikesCount + " ogillar"}>
        {score}
      </span>

      <button
        type="button"
        className={props.userHasDisliked ? "userLikeArrow down chosen" : "userLikeArrow down"}
        onClick={props.onDislikeClickACB}
        disabled={props.likeButtonsDisabled}
        aria-pressed={props.userHasDisliked}
        aria-label={props.userHasDisliked ? "Ta bort ogilla" : "Ogilla"}>
        {renderArrow()}
      </button>

      {props.loginPromptOpen && (
        <div className="userLikePrompt" role="dialog" aria-label="Logga in för att gilla">
          <button type="button" className="userLikePromptClose" aria-label="Stäng" onClick={props.onClosePromptACB}>×</button>
          <p>Logga in för att gilla eller ogilla voteringar.</p>
          <button type="button" className="userLikePromptLogin" onClick={props.onLoginACB} autoFocus>Logga in</button>
        </div>
      )}
    </div>
  );

  // Samma tunna pil som i filtren (rullgardinerna); den övre vänds uppåt i styles/home.css
  function renderArrow() {
    return <span className="userLikeChevron" aria-hidden="true"/>;
  }
}
