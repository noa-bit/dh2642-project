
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

  // Alla personer från API:et
  const allPeople = props.model.peopleArr || [];

  // Filtrera fram personer som har ett aktivt uppdrag
  // som riksdagsledamot
  const today = new Date().toISOString().slice(0, 10);

  const currentMembers = allPeople.filter(person =>
    person.personuppdrag?.uppdrag?.some(uppdrag =>
      uppdrag.typ === "kammaruppdrag" &&
      uppdrag.roll_kod === "Riksdagsledamot" &&
      (!uppdrag.tom || uppdrag.tom >= today)
    )
  );

  // Hitta vald ledamot
  const person = personId
    ? (
        props.model.currentPerson?.intressent_id === personId
          ? props.model.currentPerson
          : allPeople.find(
              p => p.intressent_id === personId
            )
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
