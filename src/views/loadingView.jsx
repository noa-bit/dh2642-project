// Laddningsanimationen (ParlaView-loggan som gif).
// props.small: bara den animerade loggan, för delar av en sida som laddar.
// Annars hela laddningssidan som visas när appen startar, med text, och vid fel
// ett meddelande och en knapp för att försöka igen.
export function LoadingView(props){
  if (props.small) {
    return (
      <div className="loadingSmall" role="status">
        <img src="/loading.gif" alt="Laddar..." />
      </div>
    );
  }

  return (
    <div className="loadingPage" role="status">
      <img src="/loading.gif" alt="" />
      <h1>Nu laddas ParlaView...</h1>
      <p>
        Här kan du få en enkel överblick över hur riksdagen och de olika
        partierna har röstat i olika frågor.
      </p>
      {props.error && (
        <div className="loadingError">
          <p>Kunde inte hämta data från riksdagen just nu.</p>
          <button type="button" onClick={props.onRetryACB}>Försök igen</button>
        </div>
      )}
    </div>
  );
}
