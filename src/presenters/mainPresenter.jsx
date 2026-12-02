import { observer } from "mobx-react-lite";
import { VotingsDocSummaryPresenter } from "../presenters/votingsDocSummaryPresenter.jsx";
import { VotingsMapPresenter } from "../presenters/votingsMapPresenter.jsx";
import { TimelinePresenter } from "../presenters/timelinePresenter.jsx";
import "/style.css";

// Sidebaren (SidebarVotingsCalendarPresenter) är borttagen från startsidan för att matcha designen.
// Lägg tillbaka den här, och sätt --sidebar-space till calc(200px + 1rem) i style.css (.timeline,
// .votingQuestion, .votingMap), om den behövs igen.

export const MainPresenter = observer(
  function MainPresenter(props){

    return (
      <div className="flexparent">
        <main className="main-content">
          <TimelinePresenter/>
          <VotingsDocSummaryPresenter
            currentDoc={props.model.currentDoc}/>
          <VotingsMapPresenter
            currentDoc={props.model.currentDoc}
            selectMemberSeatACB={selectMemberSeatACB}/>
        </main>
      </div>
    );

    function selectMemberSeatACB(seat){
      console.log("From mainPresenter "+seat);
      props.model.setSelectedMemberSeat(seat);
    }

  }
)
