import { observer } from "mobx-react-lite";
import { VotingsDocSummaryView } from "../views/votingsDocSummaryView.jsx";
import { testVotingQuestion, testVotingDescription } from "../products/testVotingData.js";
import { getRiksdagenSearchLink } from "../products/utilities.js";

export const VotingsDocSummaryPresenter = observer(
  function VotingsDocSummaryPresenter(props){
    const isTestData = !props.currentDoc?.rubrik;
    const question = isTestData ? testVotingQuestion : props.currentDoc.rubrik;
    const description = isTestData
      ? testVotingDescription
      : (props.currentDoc.underrubrik || props.currentDoc.omrostning || "");
    const docLink = isTestData 
      ? "https://www.youtube.com/watch?v=E4WlUXrJgy4" 
      : getRiksdagenSearchLink(props.currentDoc.dok_id);

    return (
      <VotingsDocSummaryView
        question={question}
        description={description}
        docLink={docLink}/>
    );
  }
);
