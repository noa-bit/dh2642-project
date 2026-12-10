import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { MainView } from "../views/mainView.jsx";
import { MemberVoteView } from "../views/memberVoteView.jsx";
import { SidebarVotingsCalendarPresenter } from "../presenters/sidebarVotingsCalendarPresenter.jsx";
import { VotingsDocSummaryPresenter } from "../presenters/votingsDocSummaryPresenter.jsx";
import { VotingsMapPresenter } from "../presenters/votingsMapPresenter.jsx";
import { TimelinePresenter } from "../presenters/timelinePresenter.jsx";
import "/style.css";

// Sidebaren (SidebarVotingsCalendarPresenter) är borttagen från startsidan för att matcha designen.
// Lägg tillbaka den här, och sätt --sidebar-space till calc(200px + 1rem) i style.css (.timeline,
// .votingQuestion, .votingMap), om den behövs igen.

export const MainPresenter = observer(

  function MainPresenter(props){
    // Röstkartans bredd i pixlar, så att kalendern kan göras lika bred
    const [fanWidth, setFanWidth] = useState(null);
    
    /*
    useEffect(() => {
      props.model.searchForPeople();
    }, [props.model]);
    */

    return (
      <div className="flexparent">
        <main className="main-content">
          
          {/*
          <button onClick={()=>{props.model.searchForVotingDocs()}}>DEBUG SEARCH FOR VOTINGS</button>
          <button onClick={()=>{props.model.searchForPeople()}}>DEBUG SEARCH FOR PEOPLE</button>
          */}
      
          <TimelinePresenter
            model={props.model}
            currentDoc={props.model.currentDoc}
            votingDocsArr={props.model.votingDocsArr}
            width={fanWidth}/>
          <VotingsDocSummaryPresenter
            currentDoc={props.model.currentDoc}/>
          <VotingsMapPresenter
            currentDoc={props.model.currentDoc}
            selectMemberSeatACB={selectMemberSeatACB}
            onFanWidthChangeACB={fanWidthChangedACB}/>
        </main>
      </div>
    );

    function fanWidthChangedACB(width){
      setFanWidth(width);
    }

    function selectMemberSeatACB(seat){
      console.log("From mainPresenter "+seat);
      props.model.setSelectedMemberSeat(seat);
    }
  }
);
