// Raden med rullgardiner under datumet: Fråga, Frågepunkt (förslagspunkt), Parti, Valkrets och Svar.
// Fråga och Frågepunkt syns bara när det finns fler än en att välja mellan, och siffran
// bredvid visar vilken som är vald av hur många (t.ex. "1/6"), så att det syns att
// riksdagen röstat om flera saker samma dag.
// Valda filter visas som rutor under raden.
// Värdet för "Alla partier"/"Alla valkretsar" (kan inte krocka med en partikod eller ett valkretsnamn)
const ALL_VALUE = "*alla*";

export function VotingSelectorView(props){
  const question = props.selectedQuestion;
  const punkter = question?.punkter || [];
  // Fråga och Frågepunkt visas bara när det finns fler än en att välja mellan
  const hasPunkter = punkter.length > 1 && punkter.some(punkt => punkt.punkt > 0);
  const hasQuestions = props.questions.length > 1;

  return (
    <div className="votingSelectorBlock">
    <div className="votingSelector">

      {hasQuestions && renderDropdown({
        label: "Fråga",
        ariaLabel: "Välj fråga",
        count: props.questions.length,
        position: props.questions.findIndex(q => q.key === question?.key) + 1,
        value: question?.key || "",
        options: props.questions.map(q => ({ value: q.key, text: q.beteckning + " – " + q.label })),
        onChange: props.onChooseQuestionACB,
      })}

      {hasPunkter && renderDropdown({
        label: "Frågepunkt",
        ariaLabel: "Välj förslagspunkt",
        count: punkter.length,
        position: punkter.findIndex(p => p.id === props.selectedDocId) + 1,
        value: props.selectedDocId || "",
        options: punkter.map(p => ({ value: p.id, text: "Förslagspunkt " + p.punkt })),
        onChange: props.onChooseDocumentACB,
      })}

      {renderMultiDropdown({
        label: "Parti",
        ariaLabel: "Lägg till eller ta bort parti i röstkartans filter",
        allText: "Alla partier",
        selected: props.partyFilters,
        // Politiska vildar har ingen riktig förkortning ("-"), så bara namnet
        options: props.parties.map(party => ({ value: party.code, text: party.code === "-" ? party.name : party.name + " (" + party.code + ")" })),
        onToggle: props.onPartyFilterACB,
        onAll: props.onAllPartiesACB,
      })}

      {renderMultiDropdown({
        label: "Valkrets",
        ariaLabel: "Lägg till eller ta bort valkrets i röstkartans filter",
        allText: "Alla valkretsar",
        selected: props.constituencyFilters,
        options: props.constituencies.map(name => ({ value: name, text: name })),
        onToggle: props.onConstituencyFilterACB,
        onAll: props.onAllConstituenciesACB,
        disabled: props.constituencies.length === 0,
      })}

      {renderDropdown({
        label: "Svar",
        ariaLabel: "Filtrera röstkartan på svar",
        value: props.voteFilter,
        options: [
          { value: "", text: "Alla svar" },
          ...props.voteOptions.map(vote => ({ value: vote, text: vote }))
        ],
        onChange: props.onVoteFilterACB,
        active: Boolean(props.voteFilter),
      })}

      {/* Partivy: ledamöterna grupperade efter parti i stället för valkrets */}
      <button
        type="button"
        className={"votingDropdown votingToggle" + (props.partyView ? " active" : "")}
        aria-pressed={props.partyView}
        onClick={props.onTogglePartyViewACB}>
        <span className="votingToggleBox" aria-hidden="true"/>
        Partivy
      </button>

    </div>

    {/* Valda filter som rutor, centrerade under raden; krysset tar bort filtret.
        Raden har alltid samma höjd så att kartan inte flyttar sig. */}
    <div className="activeFilters">
      {props.partyFilters.map(code => renderChip(partyChipText(code), () => props.onPartyFilterACB(code), partyChipStyle(code)))}
      {props.constituencyFilters.map(name => renderChip(name, () => props.onConstituencyFilterACB(name)))}
      {props.voteFilter && renderChip(props.voteFilter, () => props.onVoteFilterACB(""), voteChipStyle())}
      {/* "Rensa filter" behövs bara när det finns fler än ett filter; ett ensamt tas bort med sitt kryss */}
      {props.partyFilters.length + props.constituencyFilters.length + (props.voteFilter ? 1 : 0) > 1 && (
        <button type="button" className="clearFilters" onClick={props.onClearFiltersACB}>Rensa filter</button>
      )}
    </div>
    </div>
  );

  // Partirutan får partiets färg, samma som på partisidan
  function partyChipText(code){
    return props.parties.find(p => p.code === code)?.chipText || code;
  }

  function partyChipStyle(code){
    const party = props.parties.find(p => p.code === code);
    if (!party) return undefined;
    return { backgroundColor: party.color, borderColor: party.color, color: party.textColor };
  }

  // Svarsrutan får samma färg som svaret har i kartan
  function voteChipStyle(){
    const colors = {
      "Ja": ["var(--vote-yes)", "white"],
      "Nej": ["var(--vote-no)", "white"],
      "Avstår": ["var(--vote-abstains)", "var(--text-color)"],
      "Frånvarande": ["var(--vote-absent)", "var(--text-color)"],
    };
    const color = colors[props.voteFilter];
    if (!color) return undefined;
    return { backgroundColor: color[0], borderColor: color[0], color: color[1] };
  }

  // Rullgardin där flera kan väljas: varje val lägger till alternativet (eller tar bort
  // det om det redan är valt, markerat med ✓). "Alla ..." tar bort alla val.
  // Den står alltid på ett dolt tomt val, så att alla alternativ går att välja igen.
  function renderMultiDropdown(dropdown){
    return renderDropdown({
      label: dropdown.label,
      ariaLabel: dropdown.ariaLabel,
      value: "",
      options: [
        { value: "", text: dropdown.label, hidden: true },
        { value: ALL_VALUE, text: (dropdown.selected.length === 0 ? "✓ " : "") + dropdown.allText },
        ...dropdown.options.map(option => ({
          value: option.value,
          text: (dropdown.selected.includes(option.value) ? "✓ " : "") + option.text
        }))
      ],
      onChange: function chooseACB(value){
        if (value === ALL_VALUE) dropdown.onAll();
        else if (value) dropdown.onToggle(value);
      },
      active: dropdown.selected.length > 0,
      disabled: dropdown.disabled,
    });
  }

  function renderChip(text, onRemove, style){
    return (
      <span key={text} className="activeFilterChip" title={text} style={style}>
        <span className="activeFilterChipText">{text}</span>
        <button type="button" aria-label={"Ta bort filtret " + text} onClick={onRemove}>×</button>
      </span>
    );
  }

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
            {/* position: den valda (räknat från 1), visas som "1/6"; 0 = ingen vald */}
            {dropdown.position > 0 ? dropdown.position + "/" + dropdown.count : dropdown.count}
          </span>
        )}

        <span className="votingDropdownArrow" aria-hidden="true"/>

        <select
          aria-label={dropdown.ariaLabel}
          value={dropdown.value}
          disabled={dropdown.disabled}
          onChange={event => dropdown.onChange(event.target.value)}>
          {dropdown.options.map(option => (
            <option key={option.value} value={option.value} hidden={option.hidden}>{option.text}</option>
          ))}
        </select>
      </label>
    );
  }
}
