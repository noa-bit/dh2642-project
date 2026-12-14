// Partivyns ytor bakom bollarna: en kant och en genomskinlig yta i partifärgen per parti.
// props.areas: [{ code, color, path }]. Partiet man hovrar över (props.hoveredParty) får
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
        className={area.code === props.hoveredParty ? "hovered" : undefined}
        d={area.path}
        // Partilösa har ingen färg och får grått (se style.css)
        style={{ color: area.color || undefined }}
        onMouseEnter={enterACB}
        onMouseLeave={props.onLeaveACB}/>
    );
  }
}
