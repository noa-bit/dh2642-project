import { observer } from "mobx-react-lite";
import { SidebarVotingsCalendarView } from "../views/sidebarVotingsCalendarView.jsx";

export const SidebarVotingsCalendarPresenter = observer(
  function SidebarVotingsCalendarPresenter(props) {

  return (
    <SidebarVotingsCalendarView
      votingDocsArr={props.model.votingDocsArr}
      onSearchForVotingsACB={onSearchForVotingsACB}
      onChooseDocumentACB={onChooseDocumentACB}/>
  );

  function onSearchForVotingsACB(){
    props.model.searchForVotingDocs();
  }

  function onChooseDocumentACB(id){
    
    console.log("You chose doc: "+id);
    props.model.searchForDocument(id);
    props.model.searchForLikesForDoc(id);

  }

});

