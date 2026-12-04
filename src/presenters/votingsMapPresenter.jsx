import { observer } from "mobx-react-lite";
import { useRef, useEffect } from "react";
import { VotingsMapView } from "../views/votingsMapView.jsx";
import { testMembers } from "../products/testVotingData.js";

export const VotingsMapPresenter = observer(
  function VotingsMapPresenter(props){
    const realMembers = props.currentDoc?.ledamoter;
    const isTestData = !(realMembers?.length > 0);
    const members = isTestData ? testMembers : realMembers;

    // Mäter röstkartans bredd och berättar den för MainPresenter (så att kalendern kan bli lika bred)
    const fanRef = useRef(null);
    useEffect(observeFanWidthACB, []);

    return (
      <VotingsMapView
        fanRef={fanRef}
        members={[...members].sort(byBankACB)}
        voteCounts={countVotes(members)}
        isTestData={isTestData}
        selectSeatACB={selectSeatACB}
        selectedSeat={props.selectedSeat}/>
    );

    function observeFanWidthACB(){
      if (!fanRef.current || !props.onFanWidthChangeACB) return;
      function fanResizedACB(entries){
        props.onFanWidthChangeACB(Math.round(entries[0].contentRect.width));
      }
      const observer = new ResizeObserver(fanResizedACB);
      observer.observe(fanRef.current);
      return function stopObservingACB(){
        observer.disconnect();
      };
    }

    function countVotes(list){
      const counts = { "Ja": 0, "Nej": 0, "Avstår": 0, "Frånvarande": 0 };
      list.forEach(function countACB(member){
        const key = (member.rost in counts) ? member.rost : "Frånvarande";
        counts[key] = counts[key] + 1;
      });
      return counts;
    }

    function byBankACB(a, b){
      return a.bank - b.bank;
    }

    function selectSeatACB(seat){
      props.selectMemberSeatACB(seat);
    }
  }
);
