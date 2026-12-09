
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { MainView } from "../views/mainView.jsx";
import { MemberVoteView } from "../views/memberVoteView.jsx";
import { SidebarVotingsCalendarPresenter } from "../presenters/sidebarVotingsCalendarPresenter.jsx";
import { VotingsDocSummaryPresenter } from "../presenters/votingsDocSummaryPresenter.jsx";
import { VotingsMapPresenter } from "../presenters/votingsMapPresenter.jsx";
import { TimelinePresenter } from "../presenters/timelinePresenter.jsx";
import "/style.css";

export const MainPresenter = observer(
  function MainPresenter(props) {
    const [fanWidth, setFanWidth] = useState(null);

    useEffect(() => {
      props.model.searchForVotingDocs();
    }, [props.model]);

    return (
      <div className="flexparent">
        <main className="main-content">

          <TimelinePresenter
            model={props.model}
            currentDoc={props.model.currentDoc}
            votingDocsArr={props.model.votingDocsArr}
            width={fanWidth}
          />

          <VotingsDocSummaryPresenter
            currentDoc={props.model.currentDoc}
          />

          <VotingsMapPresenter
            currentDoc={props.model.currentDoc}
            selectMemberSeatACB={selectMemberSeatACB}
            onFanWidthChangeACB={fanWidthChangedACB}
          />

        </main>
      </div>
    );

    function fanWidthChangedACB(width) {
      setFanWidth(width);
    }

    function selectMemberSeatACB(seat) {
      console.log("From mainPresenter " + seat);
      props.model.setSelectedMemberSeat(seat);
    }
  }
);
