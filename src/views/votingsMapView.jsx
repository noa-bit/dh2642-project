import { fanLayout } from "../fanLayout.js";

// ===== Ändra solfjäderns form här =====
//
// rows:        Antal rader (bågar). Fler rader = färre bollar per rad.
// innerRadius: Hur stort hålet i mitten är, där yttersta raden = 1 (mellan 0 och 1).
//              Högre = större hål och tunnare solfjäder.
// spanDegrees: Hur många grader tårtbiten är. 180 = halvcirkel, lägre = smalare tårtbit.

// Samma form på alla skärmar. Storleken anpassas efter fönstret i style.css (.seatFan).
const FAN_SETTINGS = {
  rows: 9,
  innerRadius: 0.5,
  spanDegrees: 180,
};

export function VotingsMapView(props){
    if (!props.loaded) {
      return (
        <div className="votingMap">
          <p className="votingMapLoading">Hämtar röster...</p>
        </div>
      );
    }

    const layout = fanLayout(props.members.length, FAN_SETTINGS);

    return (
      <div className="votingMap">
        <div className="voteLegend">
          {getLegendItem("Ja", "vote-yes")}
          {getLegendItem("Nej", "vote-no")}
          {getLegendItem("Avstår", "vote-abstains")}
          {getLegendItem("Frånvarande", "vote-absent")}
        </div>
        <div className="seatFanArea">
          <div className="seatFanRow">
            <div
              ref={props.fanRef}
              className="seatFan"
              style={{ aspectRatio: layout.aspectRatio, "--fan-aspect": layout.aspectRatio, "--ball-size": layout.ballSize + "%" }}>
              {props.members.map(getVotedButtonACB)}
            </div>
          </div>
        </div>
      </div>
    );

    function getLegendItem(label, voteClass){
      return (
        <span className="voteLegendItem">
          <span className={"voteLegendDot " + voteClass}/>
          {label} {props.voteCounts[label]}
        </span>
      );
    }

    function getVotedButtonACB(member, index){
      const vote_type = (member.rost === "Ja") ? "vote-yes" :
        ( (member.rost === "Nej") ? "vote-no" :
        ( (member.rost === "Avstår") ? "vote-abstains" :
        "vote-absent"));
      const seat = layout.seats[index];

      // Med partifilter tonas andra partiers platser ner
      const dimmed = props.partyFilter && member.parti !== props.partyFilter;

      return(
        <button
          key={member.bank}
          className={dimmed ? vote_type + " seatDimmed" : vote_type}
          style={{ left: seat.left + "%", top: seat.top + "%" }}
          aria-label={member.namn + " (" + member.parti + "): " + member.rost}
          onClick={() => {onMemberVoteClickACB(member.bank);}}>
          <span className="seatTooltip" aria-hidden="true">
            {/* loading="lazy": bilden hämtas först när tooltipen visas */}
            {member.bild
              ? <img className="seatTooltipImage" src={member.bild} alt="" loading="lazy"/>
              : <span className="seatTooltipImage seatTooltipNoImage">Ingen bild</span>}
            <span className="seatTooltipName">{member.namn}</span>
            <span className="seatTooltipParty">
              {member.partyLogo &&
                <img
                  className="seatTooltipPartyLogo"
                  src={member.partyLogo}
                  alt=""
                  loading="lazy"
                  onError={event => { event.currentTarget.style.display = "none"; }}/>}
              {member.parti}
            </span>
            <span className="seatTooltipVote">
              Bänk {member.bank}, röstade: <span className={"seatTooltipVoteValue " + vote_type}>{member.rost}</span>
            </span>
          </span>
        </button>
      );

      function onMemberVoteClickACB(bank){
        props.selectSeatACB(bank);
      }

    }

}
