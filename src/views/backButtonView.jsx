// "‹ Tillbaka till Socialdemokraterna": visas på startsidan när man kommit dit
// genom att klicka på en votering på partisidan
export function BackButtonView(props){
  return (
    <button type="button" className="backButton" onClick={props.onBackACB}>
      <svg viewBox="0 0 10 16" aria-hidden="true"><polyline points="8,2 2,8 8,14"/></svg>
      {props.text}
    </button>
  );
}
