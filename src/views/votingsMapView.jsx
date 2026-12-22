import { fanLayout, partyFanLayout } from "./fanLayoutView.js";
import { LoadingView } from "./loadingView.jsx";
import { PartyAreasView } from "./partyAreasView.jsx";

// ===== Ändra solfjäderns form här =====
//
// rows:        Antal rader (bågar). Fler rader = färre bollar per rad.
// innerRadius: Hur stort hålet i mitten är, där yttersta raden = 1 (mellan 0 och 1).
//              Högre = större hål och tunnare solfjäder.
// spanDegrees: Hur många grader tårtbiten är. 180 = halvcirkel, lägre = smalare tårtbit.

// Samma form på alla skärmar. Storleken anpassas efter fönstret i styles/votingMap.css (.seatFan).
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
    const sectors = getSectors(props.members);
    // Partivy: varje parti i en egen tårtbit med raka sidor
    const partyLayout = props.partyView
      ? partyFanLayout(layout, sectors.map(sector => sector.end - sector.start))
      : null;
    const seatForMember = partyLayout
      ? partyLayout.groups.flatMap(group => group.seats)
      : assignSeats(sectors, layout.seats);
    const ballSize = (partyLayout || layout).ballSize;

    return (
      // stale: kartan visar en äldre votering än den valda (den nya gick inte att hämta)
      // pending: den valda voteringen hämtas fortfarande, den förra visas nedtonad under tiden
      <div className={"votingMap" + (props.stale ? " stale" : "") + (props.pending ? " pending" : "")} aria-busy={props.pending || undefined}>
        {props.pending && (
          <div className="votingMapPending">
            <LoadingView small/>
          </div>
        )}
        <div className="seatFanArea">
          <div className="seatFanRow">
            <div
              ref={props.fanRef}
              className={props.partyFilters?.length || props.constituencyFilters?.length || props.voteFilter || partyLayout ? "seatFan darkAbsent" : "seatFan"}
              style={{ aspectRatio: layout.aspectRatio, "--fan-aspect": layout.aspectRatio, "--ball-size": ballSize + "%" }}>
              {partyLayout && (
                <PartyAreasView
                  frame={layout.frame}
                  lineWidth={partyLayout.lineWidth}
                  edgeWidth={partyLayout.edgeWidth}
                  areas={sectors.map(getPartyAreaACB)}
                  hoveredParty={props.hoveredParty}
                  partyFilters={props.partyFilters}
                  onEnterACB={props.onHoverPartyACB}
                  onLeaveACB={leavePartyACB}/>
              )}
              {partyLayout && sectors.map(renderPartyLabelACB)}
              {props.members.map(getVotedButtonACB)}
            </div>
          </div>
        </div>
      </div>
    );

    function getPartyAreaACB(sector, index){
      return {
        code: sector.group,
        color: props.members[sector.start].partyColor,
        path: partyLayout.groups[index].path,
        edge: partyLayout.groups[index].edge
      };
    }

    // Partiets förkortning på insidan av bågen (partilösa, "-", får ingen).
    // Vanlig text i stället för SVG, så att den har en läsbar minsta storlek.
    function renderPartyLabelACB(sector, index){
      if (sector.group === "-") return null;
      const label = partyLayout.groups[index].label;
      // Tonas ner när man hovrar över ett annat parti eller filtrerar bort partiet
      const dimmed = (props.hoveredParty && props.hoveredParty !== sector.group) ||
        (props.partyFilters?.length > 0 && !props.partyFilters.includes(sector.group));
      return (
        <span
          key={sector.group}
          className={dimmed ? "partyLabel dimmed" : "partyLabel"}
          style={{ left: label.left + "%", top: label.top + "%", "--dx": label.dx, "--dy": label.dy }}
          aria-hidden="true">
          {sector.group}
        </span>
      );
    }

    // Partiet är kvar när musen går mellan partiets yta och bollarna i den
    function leavePartyACB(event){
      const target = event.relatedTarget;
      if (!target?.closest?.(".seatFan button, .partyOutlines path")) props.onHoverPartyACB(null);
    }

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
        (props.hoveredParty && props.hoveredParty !== member.parti ? " seatOtherParty" : "") +
        (seat.top < TOOLTIP_BELOW_TOP ? " tooltipBelow" : "");

      return(
        <button
          key={member.bank}
          className={className}
          style={{
            left: seat.left + "%",
            top: seat.top + "%"
          }}
          aria-label={member.namn + " (" + member.parti + "): " + member.rost}
          onMouseEnter={enterSeatACB}
          onMouseLeave={leavePartyACB}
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
              {member.partyText || member.parti}
            </span>
            <span className="seatTooltipVote">
              Bänk {member.bank}, röstade: <span className={"seatTooltipVoteValue " + vote_type}>{member.rost}</span>
            </span>
          </span>
        </button>
      );

      function enterSeatACB(event){
        placeTooltipACB(event);
        props.onHoverPartyACB(member.parti);
        props.onHoverMemberACB?.(member);
      }

      function onMemberVoteClickACB(bank){
        props.selectSeatACB(bank);
      }

    }

}

// Delar upp ledamöterna i sektorer: ledamöter i rad med samma seatGroup (valkrets eller parti)
function getSectors(members){
  const sectors = [];
  members.forEach(function addMemberACB(member, index){
    const last = sectors[sectors.length - 1];
    if (last && last.group === member.seatGroup) last.end = index + 1;
    else sectors.push({ group: member.seatGroup, start: index, end: index + 1 });
  });
  return sectors;
}

// Varje sektor får sina platser i fjädern, tagna från vänster. Inom sektorn sätts ledamöterna (sorterade efter bänknummer) från
// innersta raden och utåt, så att de som sitter längst fram hamnar närmast mitten.
function assignSeats(sectors, seats){
  return sectors.flatMap(function sectorSeatsACB(sector){
    return seats.slice(sector.start, sector.end)
      .sort(function innerFirstACB(a, b){ return (a.r - b.r) || (b.angle - a.angle); });
  });
}

// Klassen tooltipBelow är en första gissning. När man hovrar mäts rutan: hamnar den
// under menyn läggs den under bollen, och hamnar den nedanför skärmen läggs den
// ovanför (data-tip, som CSS:en läser). Behövs på små skärmar där fjädern är liten.
// Hamnar rutan utanför skärmens sida flyttas den in (--tip-shift).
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

    // Sidans synliga yta, utan plats reserverad för scrollisten (scrollbar-gutter)
    const page = document.documentElement.getBoundingClientRect();
    const margin = 8;
    const centerX = seat.left + seat.width / 2;
    const halfWidth = tip.offsetWidth / 2;
    const overflowLeft = Math.max(0, page.left + margin - (centerX - halfWidth));
    const overflowRight = Math.max(0, centerX + halfWidth - (page.right - margin));
    tip.style.setProperty("--tip-shift", (overflowLeft - overflowRight) + "px");
  });
}
