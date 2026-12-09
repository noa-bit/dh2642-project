
import { observer } from "mobx-react-lite";
import { useState, useEffect } from "react";
import { VotingsFilterPresenter } from "../presenters/votingsFilterPresenter.jsx";
import { VotingsDocSummaryPresenter } from "../presenters/VotingsDocSummaryPresenter.jsx";
import { VotingsMapPresenter } from "../presenters/VotingsMapPresenter.jsx";
import { TimelinePresenter } from "../presenters/timelinePresenter.jsx";
import "/style.css";

export const MainPresenter = observer(
  function MainPresenter(props) {
    const [fanWidth, setFanWidth] = useState(null);

    useEffect(() => {
      props.model.searchForVotingDocs();
      props.model.searchForVoteList();
    }, [props.model]);

    return (
      <div className="flexparent">
        <main className="main-content">

          <VotingsFilterPresenter model={props.model} />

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
      props.model.setSelectedMemberSeat(seat);
    }
  }
);
