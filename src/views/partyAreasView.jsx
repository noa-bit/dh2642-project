// Partivyns ytor bakom bollarna: en tunn kant och en genomskinlig yta i partifärgen per parti.
// props.areas: [{ code, color, areaColor, path }], areaColor är ytans färg om den
// ska skilja sig från kantens. Partiet man hovrar över (props.hoveredParty) får
// starkare färg och de andra tonas ner.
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

  function renderAreaACB(area){
    function enterACB(){ props.onEnterACB(area.code); }

    return (
      <path
        key={area.code}
        className={area.code === props.hoveredParty ? "partyArea hovered" : "partyArea"}
        d={area.path}
        // Partilösa har ingen färg och får grått (se style.css)
        style={{ color: area.color || undefined, fill: area.areaColor || undefined }}
        onMouseEnter={enterACB}
        onMouseLeave={props.onLeaveACB}/>
    );
  }
}
