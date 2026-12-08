import { observer } from "mobx-react-lite";
import { useEffect } from "react";
import { MainView } from "../views/mainView.jsx";
import { MemberVoteView } from "../views/memberVoteView.jsx";
import { SidebarVotingsCalendarPresenter } from "../presenters/sidebarVotingsCalendarPresenter.jsx";
import { VotingsDocSummaryPresenter } from "../presenters/votingsDocSummaryPresenter.jsx";
import { VotingsMapPresenter } from "../presenters/votingsMapPresenter.jsx";
import "/style.css";

export const MainPresenter = observer(
  function MainPresenter(props) {

    useEffect(() => {
      props.model.searchForPeople();
    }, [props.model]);

    return (
      <div className="flexparent">
        <aside className="sidebar">
          <SidebarVotingsCalendarPresenter
            model={props.model}
          />
        </aside>

        <main className="main-content">
          <VotingsDocSummaryPresenter
            currentDoc={props.model.currentDoc}
          />

          <MemberVoteView
            currentDoc={props.model.currentDoc}
            selectedMemberSeat={props.model.selectedMemberSeat}
          />

          <VotingsMapPresenter
            currentDoc={props.model.currentDoc}
            selectMemberSeatACB={selectMemberSeatACB}
            selectedSeat={props.model.selectedMemberSeat}
          />
        </main>
      </div>
    );

    function selectMemberSeatACB(seat) {
      console.log("From mainPresenter " + seat);
      props.model.setSelectedMemberSeat(seat);
    }
  }
);
