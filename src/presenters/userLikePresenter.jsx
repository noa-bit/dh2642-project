import { observer } from "mobx-react-lite";
import { UserLikeView } from "../views/userLikeView.jsx";
import { castUserLike } from "../products/firestoreSource.js";

export const UserLikePresenter = observer(function  UserVotePresenter(props){

  return (
    <UserLikeView
      onLikeClickACB={onLikeClickACB}/>
  );

  function onLikeClickACB(){
    castUserLike(props.model.currentDoc.dokId, 1).then(() => console.log("lyckades lajka"));
  }

});
