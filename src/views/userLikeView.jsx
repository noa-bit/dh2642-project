// Gilla/ogilla voteringen: pil upp, poängen (gillar minus ogillar) och pil ner.
// Den pil man har valt får färg; ett nytt klick på den tar bort rösten.
// Går bara att använda inloggad.
export function UserLikeView(props) {
  const score = props.likesCount - props.dislikesCount;
  const title = props.likeButtonsDisabled ? "Logga in för att gilla eller ogilla" : undefined;

  return (
    <div className="userLike" title={title}>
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
    </div>
  );

  // Samma tunna pil som i filtren (rullgardinerna); den övre vänds uppåt i styles/home.css
  function renderArrow() {
    return <span className="userLikeChevron" aria-hidden="true"/>;
  }
}
