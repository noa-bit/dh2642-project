import { observer } from "mobx-react-lite";
import { VotingsMapView } from "../views/votingsMapView.jsx";

export const VotingsMapPresenter = observer(
  function VotingsMapPresenter(props){
    return (
      <VotingsMapView 
        currentDoc={props.currentDoc}
        selectSeatACB={selectSeatACB}
        selectedSeat={props.selectedSeat}/>
    );

    function selectSeatACB(seat){
      props.selectMemberSeatACB(seat);
    }
  }
);
