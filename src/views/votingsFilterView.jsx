
import { useState } from "react";

export function VotingsFilterView(props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="votingsFilter">
      <button
        className="votingsFilterButton"
        onClick={() => setIsOpen(!isOpen)}
      >
        Filter
      </button>

      {isOpen && (
        <div className="votingsFilterPopup">
          <h3>Filtrera omröstningar</h3>

          <label>
            Resultat
            <select
              value={props.selectedResult}
              onChange={event =>
                props.onResultChangeACB(event.target.value)
              }
            >
              <option value="">Alla resultat</option>
              <option value="ja">Ja-sidan vann</option>
              <option value="nej">Nej-sidan vann</option>
              <option value="lika">Lika</option>
            </select>
          </label>

          <label>
            Utskott
            <select
              value={props.selectedCommittee}
              onChange={event =>
                props.onCommitteeChangeACB(event.target.value)
              }
            >
              <option value="">Alla utskott</option>
              {props.committees.map(committee => (
                <option key={committee} value={committee}>
                  {committee}
                </option>
              ))}
            </select>
          </label>

          <button
            className="votingsFilterReset"
            onClick={props.onResetACB}
          >
            Rensa filter
          </button>
        </div>
      )}
    </div>
  );
}
