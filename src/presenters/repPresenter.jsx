import { observer } from "mobx-react-lite";
import { useParams } from "react-router-dom";
import { RepView } from "../views/repView.jsx";

const RepPresenter = observer(function RepPresenter(props) {
  const { personId } = useParams();

  const person = props.model.peopleArr.find(
    p => p.intressent_id === personId
  );

  return (
    <RepView
      person={person}
      personId={personId}
    />
  );
});

export { RepPresenter };