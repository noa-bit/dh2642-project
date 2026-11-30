import { useState } from "react";
import { OpenRepButton } from "./OpenRepButton.jsx";

export function MainView(props) {
  const [searchText, setSearchText] = useState("");

  const filteredPeople = props.peopleArr.filter(person => {
    const fullName =
      `${person.tilltalsnamn || ""} ${person.efternamn || ""}`;

    return fullName
      .toLowerCase()
      .includes(searchText.toLowerCase());
  });

  return (
    <div>
      <button onClick={onButtonClickACB}>
        Search for votings
      </button>

      <div>
        {props.votingDocsArr.length > 0
          ? props.votingDocsArr.map(getLineForDocACB)
          : "Inga dokument"}
      </div>

      <hr />

      <h2>Sök efter ledamot</h2>

      <input
        type="text"
        placeholder="Skriv politikerns namn..."
        value={searchText}
        onChange={event => setSearchText(event.target.value)}
      />

      <div>
        {filteredPeople.map(person => (
          <div key={person.intressent_id}>
            <span>
              {person.tilltalsnamn} {person.efternamn}
              {" "}({person.parti})
            </span>

            <OpenRepButton
              personId={person.intressent_id}
            />
          </div>
        ))}
      </div>
    </div>
  );

  function onButtonClickACB() {
    props.onSearchForVotingsACB();
  }

  function getLineForDocACB(doc) {
    return (
      <div key={doc.dok_id}>
        <div>{doc.titel}</div>
        <div>
          Tid: {doc.publicerad}, id: {doc.dok_id}
          <button onClick={() => onChooseACB(doc.dok_id)}>
            choose
          </button>
        </div>
      </div>
    );
  }

  function onChooseACB(id) {
    props.onChooseDocumentACB(id);
  }
}