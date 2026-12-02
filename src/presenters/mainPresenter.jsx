import { observer } from "mobx-react-lite";
import { useEffect } from "react";
import { MainView } from "../views/mainView.jsx";

export const MainPresenter = observer(function MainPresenter(props) {

  useEffect(() => {
    props.model.searchForPeople();
  }, [props.model]);

  return (
    <MainView
      votingDocsArr={props.model.votingDocsArr}
      peopleArr={props.model.getCurrentMembers()}
      onSearchForVotingsACB={onSearchForVotingsACB}
      onChooseDocumentACB={onChooseDocumentACB}
    />
  );

  function onSearchForVotingsACB() {
    props.model.searchForVotingDocs();
  }

  function onChooseDocumentACB(id) {
    props.model.searchForDocument(id);
    window.location.hash = "#/doc";
  }
});