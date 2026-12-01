import { observer } from "mobx-react-lite";
import { VotingsDocSummaryView } from "../views/votingsDocSummaryView.jsx";

export const VotingsDocSummaryPresenter = observer(
  function VotingsDocSummaryPresenter(props){
    return (
      <VotingsDocSummaryView
        currentDoc={props.currentDoc}/>
    );   
  }
);
