import { observer } from "mobx-react-lite";
import { PartyView } from "../views/partyView.jsx";

const PartyPresenter = observer(function PartyPresenter(props) {

  return (
    <PartyView model={props.model} />
  );

});

export { PartyPresenter };