import { fanLayout } from "../fanLayout.js";
import { LoadingView } from "./loadingView.jsx";

// ===== Ändra solfjäderns form här =====
//
// rows:        Antal rader (bågar). Fler rader = färre bollar per rad.
// innerRadius: Hur stort hålet i mitten är, där yttersta raden = 1 (mellan 0 och 1).
//              Högre = större hål och tunnare solfjäder.
// spanDegrees: Hur många grader tårtbiten är. 180 = halvcirkel, lägre = smalare tårtbit.

// Samma form på alla skärmar. Storleken anpassas efter fönstret i style.css (.seatFan).
// Platserna fylls tårtbit för tårtbit från vänster, i den ordning presentern sorterar
// ledamöterna, så att varje valkrets (eller parti i partivyn) blir en egen sektor.
const FAN_SETTINGS = {
  rows: 10,
  innerRadius: 0.43,
  spanDegrees: 180,
};

// Platser vars överkant ligger högre upp än så här (i procent av solfjäderns höjd)
// visar hover-rutan under bollen i stället för ovanför
const TOOLTIP_BELOW_TOP = 45;

export function VotingsMapView(props){
    if (!props.loaded) {
      return (
        <div className="votingMap">
          <LoadingView small/>
        </div>
      );
    }

    const layout = fanLayout(props.members.length, FAN_SETTINGS);
    const seatForMember = assignSeats(props.members, layout.seats);

    return (
      <div className="votingMap">
        <div className="seatFanArea">
          <div className="seatFanRow">
            <div
              ref={props.fanRef}
              className={props.partyFilters?.length || props.constituencyFilters?.length || props.voteFilter ? "seatFan filtered" : "seatFan"}
              style={{ aspectRatio: layout.aspectRatio, "--fan-aspect": layout.aspectRatio, "--ball-size": layout.ballSize + "%" }}>
              {props.members.map(getVotedButtonACB)}
            </div>
          </div>
        </div>
      </div>
    );

    function getVotedButtonACB(member, index){
      const vote_type = (member.rost === "Ja") ? "vote-yes" :
        ( (member.rost === "Nej") ? "vote-no" :
        ( (member.rost === "Avstår") ? "vote-abstains" :
        "vote-absent"));
      const seat = seatForMember[index];

      // Med parti-, valkrets- eller svarsfilter tonas platser som inte matchar ner
      const dimmed =
        (props.partyFilters?.length > 0 && !props.partyFilters.includes(member.parti)) ||
        (props.constituencyFilters?.length > 0 && !props.constituencyFilters.includes(member.valkrets)) ||
        (props.voteFilter && member.voteCategory !== props.voteFilter);

      // Platser i solfjäderns övre del visar rutan under bollen, annars hamnar
      // den under menyn
      const className = vote_type +
        (dimmed ? " seatDimmed" : "") +
        (seat.top < TOOLTIP_BELOW_TOP ? " tooltipBelow" : "");

      return(
        <button
          key={member.bank}
          className={className}
          style={{
            left: seat.left + "%",
            top: seat.top + "%",
            // Partivy: bollarna i partifärg i stället för svarsfärg
            ...(props.partyView && member.partyColor ? { backgroundColor: member.partyColor } : {})
          }}
          aria-label={member.namn + " (" + member.parti + "): " + member.rost}
          onMouseEnter={placeTooltipACB}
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

// Varje sektor (ledamöter i rad med samma seatGroup) får sina platser i fjädern, tagna
// från vänster. Inom sektorn sätts ledamöterna (sorterade efter bänknummer) från
// innersta raden och utåt, så att de som sitter längst fram hamnar närmast mitten.
function assignSeats(members, seats){
  const result = new Array(members.length);
  let start = 0;
  while (start < members.length) {
    let end = start + 1;
    while (end < members.length && members[end].seatGroup === members[start].seatGroup) end++;

    const sectorSeats = seats.slice(start, end)
      .sort(function innerFirstACB(a, b){ return (a.r - b.r) || (b.angle - a.angle); });
    for (let i = start; i < end; i++) result[i] = sectorSeats[i - start];

    start = end;
  }
  return result;
}

// Klassen tooltipBelow är en första gissning. När man hovrar mäts rutan: hamnar den
// under menyn läggs den under bollen, och hamnar den nedanför skärmen läggs den
// ovanför (data-tip, som CSS:en läser). Behövs på små skärmar där fjädern är liten.
function placeTooltipACB(event){
  const button = event.currentTarget;
  delete button.dataset.tip;
  requestAnimationFrame(function measureACB(){
    const tip = button.querySelector(".seatTooltip");
    if (!tip) return;
    // Bollen växer 1.5x med en animation, så vi räknar ut var rutan hamnar
    // när animationen är klar i stället för att mäta mitt i den.
    const seat = button.getBoundingClientRect();
    const centerY = seat.top + seat.height / 2;
    const reach = 1.5 * (button.offsetHeight / 2 + 14) + tip.offsetHeight;
    const menuBottom = document.querySelector(".menuFrame")?.getBoundingClientRect().bottom || 0;
    const fitsAbove = centerY - reach >= menuBottom + 6;
    const fitsBelow = centerY + reach <= window.innerHeight - 6;
    if (!fitsAbove) button.dataset.tip = "below";
    else if (!fitsBelow) button.dataset.tip = "above";
  });
}
