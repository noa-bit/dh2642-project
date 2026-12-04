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
          <div
            ref={props.fanRef}
            className="seatFan"
            style={{ aspectRatio: layout.aspectRatio, "--fan-aspect": layout.aspectRatio, "--ball-size": layout.ballSize + "%" }}>
            {props.members.map(getVotedButtonACB)}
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

      return(
        <button
          key={member.bank}
          className={vote_type}
          style={{ left: seat.left + "%", top: seat.top + "%" }}
          aria-label={member.namn + " (" + member.parti + "): " + member.rost}
          onClick={() => {onMemberVoteClickACB(member.bank);}}>
          <span className="seatTooltip" aria-hidden="true">
            <img className="seatTooltipImage" src="/placeholder.svg" alt=""/>
            <span className="seatTooltipName">{member.namn}</span>
            <span className="seatTooltipParty">
              <img className="seatTooltipPartyLogo" src="/placeholder.svg" alt=""/>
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
