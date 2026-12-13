// Raden med rullgardiner under tidslinjen: Filtrera (parti), Fråga och Förslagspunkt.
// Siffran bredvid Fråga/Förslagspunkt visar hur många det finns att välja mellan,
// så att det syns att riksdagen röstat om flera saker samma dag.
export function VotingSelectorView(props){
  const question = props.selectedQuestion;
  const punkter = question?.punkter || [];
  const hasPunkter = punkter.some(punkt => punkt.punkt > 0);

  return (
    <div
      className="votingSelector"
      style={props.width ? { width: props.width + "px" } : undefined}>

      {renderDropdown({
        label: props.partyFilter ? "Filtrera: " + props.partyFilter : "Filtrera",
        ariaLabel: "Filtrera röstkartan på parti",
        value: props.partyFilter,
        options: [
          { value: "", text: "Alla partier" },
          ...props.parties.map(party => ({ value: party.code, text: party.name + " (" + party.code + ")" }))
        ],
        onChange: props.onPartyFilterACB,
        active: Boolean(props.partyFilter),
      })}

      {renderDropdown({
        label: "Fråga",
        ariaLabel: "Välj fråga",
        count: props.questions.length,
        value: question?.key || "",
        options: props.questions.map(q => ({ value: q.key, text: q.beteckning + " – " + q.label })),
        onChange: props.onChooseQuestionACB,
        disabled: props.questions.length === 0,
      })}

      {renderDropdown({
        label: "Förslagspunkt",
        ariaLabel: "Välj förslagspunkt",
        count: hasPunkter ? punkter.length : 0,
        value: props.selectedDocId || "",
        options: punkter.map(p => ({ value: p.id, text: "Förslagspunkt " + p.punkt })),
        onChange: props.onChooseDocumentACB,
        disabled: !hasPunkter,
      })}
    </div>
  );

  // Ser ut som text med en pil, men är en vanlig <select> (osynlig, ovanpå texten)
  // så att listan och tangentbordsstyrning fungerar som vanligt
  function renderDropdown(dropdown){
    const className = "votingDropdown" +
      (dropdown.active ? " active" : "") +
      (dropdown.disabled ? " disabled" : "");

    return (
      <label className={className}>
        <span>{dropdown.label}</span>

        {dropdown.count > 0 && (
          <span className={dropdown.count > 1 ? "votingDropdownCount many" : "votingDropdownCount"}>
            {dropdown.count}
          </span>
        )}

        <span className="votingDropdownArrow" aria-hidden="true"/>

        <select
          aria-label={dropdown.ariaLabel}
          value={dropdown.value}
          disabled={dropdown.disabled}
          onChange={event => dropdown.onChange(event.target.value)}>
          {dropdown.options.map(option => (
            <option key={option.value} value={option.value}>{option.text}</option>
          ))}
        </select>
      </label>
    );
  }
}
