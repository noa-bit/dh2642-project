
import { observer } from "mobx-react-lite";
import { useParams } from "react-router-dom";
import { useEffect } from "react";
import { RepView } from "../views/repView.jsx";

const RepPresenter = observer(function RepPresenter(props) {
  const { personId } = useParams();

  useEffect(() => {
    if (personId) {
      props.model.searchForPerson(personId);
    } else if (props.model.peopleArr.length === 0) {
      props.model.searchForPeople();
    }
  }, [props.model, personId]);

  const allPeople = props.model.peopleArr || [];
  const today = new Date().toISOString().slice(0, 10);

  // Kontrollera om personen är aktiv partiledare
  function isPartyLeader(person) {
    return person.personuppdrag?.uppdrag?.some(uppdrag =>
      uppdrag.typ === "partiuppdrag" &&
      uppdrag.roll_kod === "Partiledare" &&
      (!uppdrag.tom || uppdrag.tom.slice(0, 10) >= today) &&
      (!uppdrag.from || uppdrag.from.slice(0, 10) <= today)
    );
  }

  // Filtrera fram nuvarande riksdagsledamöter
  const currentMembers = allPeople
    .filter(person =>
      person.personuppdrag?.uppdrag?.some(uppdrag =>
        uppdrag.typ === "kammaruppdrag" &&
        uppdrag.roll_kod === "Riksdagsledamot" &&
        (!uppdrag.tom || uppdrag.tom.slice(0, 10) >= today)
      )
    )
    .sort((a, b) => {
      // Partiledare först
      if (isPartyLeader(a) && !isPartyLeader(b)) return -1;
      if (!isPartyLeader(a) && isPartyLeader(b)) return 1;

      // Därefter alfabetiskt
      return (a.efternamn || "").localeCompare(
        b.efternamn || "",
        "sv"
      );
    });

  // Hitta vald ledamot
  const person = personId
    ? (
        props.model.currentPerson?.intressent_id === personId
          ? props.model.currentPerson
          : allPeople.find(p => p.intressent_id === personId)
      )
    : null;

  return (
    <RepView
      person={person}
      personId={personId}
      people={currentMembers}
    />
  );
});

export { RepPresenter };
