import { observer } from "mobx-react-lite";
import { VotingsMapView } from "../views/votingsMapView.jsx";
import { testMembers } from "../products/testVotingData.js";

export const VotingsMapPresenter = observer(
  function VotingsMapPresenter(props){
    const realMembers = props.currentDoc?.ledamoter;
    const isTestData = !(realMembers?.length > 0);
    const members = isTestData ? testMembers : realMembers;

    return (
      <VotingsMapView
        members={[...members].sort(byBankACB)}
        voteCounts={countVotes(members)}
        isTestData={isTestData}
        selectSeatACB={selectSeatACB}
        selectedSeat={props.selectedSeat}/>
    );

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
