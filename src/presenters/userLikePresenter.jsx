import { observer } from "mobx-react-lite";
import { getAuth } from "firebase/auth";
import { UserLikeView } from "../views/userLikeView.jsx";
import { castUserLike, removeUserLike } from "../products/firestoreSource.js";

export const UserLikePresenter = observer(function  UserVotePresenter(props){

  const likes = props.model.likesForDoc;
  
  const likesCount = [...likes].filter((like) => like.value === 1).length;
  const dislikesCount = likes.filter((vote) => vote.value === -1).length;
  
  const userId = getAuth().currentUser?.uid;
  const userHasLiked = Boolean(
    userId && likes.some((like) => like.userId === userId && like.value === 1)
  )
  ;const userHasDisliked = Boolean(
    userId && likes.some((vote) => vote.userId === userId && vote.value === -1)
  );
  
  function onLikeClickACB() {
    changeVote(userHasLiked ? removeUserLike : () => castUserLike(props.model.currentDocId, 1));
  }

  function onDislikeClickACB() {
    changeVote(userHasDisliked ? removeUserLike : () => castUserLike(props.model.currentDocId, -1));
  }

  
  function changeVote(action) {
    const dokId = props.model.currentDocId;

    Promise.resolve()
      .then(() => action(dokId))
      .then(() => props.model.searchForLikesForDoc(dokId))
      .catch((error) => console.error("Could not change vote:", error));
  }


  return (
    <UserLikeView
      onLikeClickACB={onLikeClickACB}
      onDislikeClickACB={onDislikeClickACB}
      likesCount={likesCount}
      dislikesCount={dislikesCount}
      userHasLiked={userHasLiked}
      userHasDisliked={userHasDisliked}
      likeButtonsDisabled={!props.model.loggedIn}
      />
  );
  

});
