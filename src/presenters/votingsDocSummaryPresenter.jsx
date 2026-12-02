import { observer } from "mobx-react-lite";
import { VotingsDocSummaryView } from "../views/votingsDocSummaryView.jsx";
import { testVotingQuestion, testVotingDescription } from "../products/testVotingData.js";

export const VotingsDocSummaryPresenter = observer(
  function VotingsDocSummaryPresenter(props){
    const isTestData = !props.currentDoc?.rubrik;
    const question = isTestData ? testVotingQuestion : props.currentDoc.rubrik;
    const description = isTestData
      ? testVotingDescription
      : (props.currentDoc.underrubrik || props.currentDoc.omrostning || "");

    return (
      <VotingsDocSummaryView
        question={question}
        description={description}/>
    );
  }
);
