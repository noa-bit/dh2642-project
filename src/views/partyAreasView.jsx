// Partivyns ytor bakom bollarna: varje parti har grå bakgrund, varannan ljusare och varannan
// mörkare, och en tjock kant i partifärgen längst ut (den yttre bågen). Kanten klipps
// till ytans form.
// props.areas: [{ code, color, path, edge }]. Partiet man hovrar över (props.hoveredParty) får
// starkare färg och de andra tonas ner. Partier som inte är med i partifiltret
// (props.partyFilters) tonas också ner och går inte att hovra.
export function PartyAreasView(props){
  const { left, top, width, height } = props.frame;

  return (
    <svg
      className={props.hoveredParty ? "partyOutlines hasHovered" : "partyOutlines"}
      viewBox={[left, top, width, height].join(" ")}
      strokeWidth={props.lineWidth}
      aria-hidden="true">
      {props.areas.map(renderAreaACB)}
    </svg>
  );

  function renderAreaACB(area, index){
    function enterACB(){ props.onEnterACB(area.code); }

    const clipId = "partyClip-" + area.code;
    const filteredOut = props.partyFilters?.length > 0 && !props.partyFilters.includes(area.code);

    return (
      <g
        key={area.code}
        className={"partyArea" + (index % 2 === 1 ? " darker" : "") + (area.code === props.hoveredParty ? " hovered" : "") + (filteredOut ? " filteredOut" : "")}
        // Partilösa har ingen färg och får grått (se styles/votingMap.css)
        style={{ color: area.color || undefined }}>
        <clipPath id={clipId}><path d={area.path}/></clipPath>
        <path
          className="partyAreaShape"
          d={area.path}
          onMouseEnter={enterACB}
          onMouseLeave={props.onLeaveACB}/>
        <path
          className="partyAreaEdge"
          d={area.edge}
          clipPath={"url(#" + clipId + ")"}
          // Dubbelt så bred, eftersom halva (utanför ytan) klipps bort
          strokeWidth={2 * props.edgeWidth}/>
      </g>
    );
  }
}
