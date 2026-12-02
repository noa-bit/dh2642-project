import { fanLayout } from "../fanLayout.js";

// ===== Ändra solfjäderns form här =====
//
// Undersidan är alltid rak: alla rader slutar på samma vågräta linje.
//
// rows:        Antal rader (bågar). Fler rader = färre bollar per rad.
// innerRadius: Hur stort hålet i mitten är, där yttersta raden = 1 (mellan 0 och 1).
//              Högre = större hål och tunnare solfjäder.
// flatness:    0 = halvcirkel. Högre (upp mot 0.9) = flackare och bredare båge.

// Formen på små skärmar (mobil): en halvbåge
const SMALL_SCREEN_FAN = {
  rows: 11,
  innerRadius: 0.35,
  flatness: 0,
};

// Formen på stora skärmar: bredare och flackare
const LARGE_SCREEN_FAN = {
  rows: 13,
  innerRadius: 0.4,
  flatness: 0.75,
};

// Under SMALL_SCREEN_WIDTH används SMALL_SCREEN_FAN, över LARGE_SCREEN_WIDTH används LARGE_SCREEN_FAN.
// Däremellan glider formen gradvis från den ena till den andra.
const SMALL_SCREEN_WIDTH = 500;
const LARGE_SCREEN_WIDTH = 1400;

function fanSettingsForWidth(screenWidth) {
  const t = Math.min(1, Math.max(0, (screenWidth - SMALL_SCREEN_WIDTH) / (LARGE_SCREEN_WIDTH - SMALL_SCREEN_WIDTH)));
  function mixACB(key) {
    return SMALL_SCREEN_FAN[key] + (LARGE_SCREEN_FAN[key] - SMALL_SCREEN_FAN[key]) * t;
  }
  return {
    rows: Math.round(mixACB("rows")),
    innerRadius: mixACB("innerRadius"),
    flatness: mixACB("flatness"),
  };
}

export function VotingsMapView(props){
    const layout = fanLayout(props.members.length, fanSettingsForWidth(props.screenWidth));

    return (
      <div className="votingMap">
        {props.isTestData && <div>Test View VotingMap</div>}
        <div
          className="seatFan"
          style={{ aspectRatio: layout.aspectRatio, "--ball-size": layout.ballSize + "%" }}>
          {props.members.map(getVotedButtonACB)}
        </div>
      </div>
    );

    function getVotedButtonACB(member, index){
      const vote_type = (member.rost === "Ja") ? "vote-yes" :
        ( (member.rost === "Nej") ? "vote-no" :
        ( (member.rost === "Avstår") ? "vote-abstains" :
        "vote-absent"));
      const seat = layout.seats[index];

      return(
        <button
          key={member.bank}
          className={vote_type}
          style={{ left: seat.left + "%", top: seat.top + "%" }}
          title={member.namn + " (" + member.parti + "): " + member.rost}
          aria-label={member.namn + " (" + member.parti + "): " + member.rost}
          onClick={() => {onMemberVoteClickACB(member.bank);}}/>
      );

      function onMemberVoteClickACB(bank){
        props.selectSeatACB(bank);
      }

    }

}
