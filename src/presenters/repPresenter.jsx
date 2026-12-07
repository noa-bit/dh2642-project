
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

  const person = personId
    ? (
        props.model.currentPerson?.intressent_id === personId
          ? props.model.currentPerson
          : props.model.peopleArr.find(
              p => p.intressent_id === personId
            )
      )
    : null;

  return (
    <RepView
      person={person}
      personId={personId}
      people={props.model.peopleArr}
    />
  );
});

export { RepPresenter };
