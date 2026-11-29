import { observer } from "mobx-react-lite";
import { RepView } from "../views/repView.jsx";

const RepPresenter = observer(function RepPresenter(props) {

  return (
    <RepView model={props.model} />
  );

});

export { RepPresenter };