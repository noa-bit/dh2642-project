import { observer } from "mobx-react-lite";
import { useState, useEffect } from "react";
import { VotingsMapView } from "../views/votingsMapView.jsx";
import { testMembers } from "../products/testVotingData.js";

export const VotingsMapPresenter = observer(
  function VotingsMapPresenter(props){
    const [screenWidth, setScreenWidth] = useState(window.innerWidth);

    useEffect(listenToResizeACB, []);

    const realMembers = props.currentDoc?.ledamoter;
    const isTestData = !(realMembers?.length > 0);
    const members = isTestData ? testMembers : realMembers;

    return (
      <VotingsMapView
        members={[...members].sort(byBankACB)}
        isTestData={isTestData}
        screenWidth={screenWidth}
        selectSeatACB={selectSeatACB}
        selectedSeat={props.selectedSeat}/>
    );

    function byBankACB(a, b){
      return a.bank - b.bank;
    }

    function selectSeatACB(seat){
      props.selectMemberSeatACB(seat);
    }

    function listenToResizeACB(){
      function resizedACB(){
        setScreenWidth(window.innerWidth);
      }
      window.addEventListener("resize", resizedACB);
      return function stopListeningACB(){
        window.removeEventListener("resize", resizedACB);
      };
    }
  }
);
