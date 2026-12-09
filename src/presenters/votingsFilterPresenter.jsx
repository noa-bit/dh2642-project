
import { observer } from "mobx-react-lite";
import { VotingsFilterView } from "../views/votingsFilterView.jsx";

export const VotingsFilterPresenter = observer(
  function VotingsFilterPresenter(props) {
    const documents = props.model.votingDocsArr;

    const committees = [
      ...new Set(
        documents
          .map(doc => doc.organ)
          .filter(Boolean)
      )
    ].sort();

    return (
      <VotingsFilterView
        committees={committees}
        selectedResult={props.model.selectedResult}
        selectedCommittee={props.model.selectedCommittee}
        onResultChangeACB={result =>
          props.model.setSelectedResult(result)
        }
        onCommitteeChangeACB={committee =>
          props.model.setSelectedCommittee(committee)
        }
        onResetACB={() => props.model.resetVotingsFilters()}
      />
    );
  }
);
