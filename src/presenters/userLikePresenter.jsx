import { observer } from "mobx-react-lite";
import { UserLikeView } from "../views/userLikeView.jsx";
import { castUserLike, removeUserLike } from "../products/firestoreSource.js";
import { useEffect } from "react";

// Gilla/ogilla den valda voteringen. Siffrorna är det totala antalet gillanden och
// ogillanden från alla användare (votings/<dokId>/likes).
export const UserLikePresenter = observer(function UserLikePresenter(props){
  const dokId = props.model.currentDocId;
  const userHasLiked = props.model.userLikes.liked.includes(dokId);
  const userHasDisliked = props.model.userLikes.disliked.includes(dokId);
  const likes = props.model.likesForDoc;
  const likesCount = likes.filter(like => like.value === 1).length;
  const dislikesCount = likes.filter(like => like.value === -1).length;

  // Hämta voteringens röster när en annan votering väljs
  useEffect(() => {
    if (dokId) props.model.searchForLikesForDoc(dokId);
  }, [dokId]);

  function onLikeClickACB() {
    changeVote(userHasLiked ? 0 : 1);
  }

  function onDislikeClickACB() {
    changeVote(userHasDisliked ? 0 : -1);
  }

  // Visas direkt; går sparandet fel återställs den tidigare rösten
  function changeVote(value) {
    const previous = userHasLiked ? 1 : userHasDisliked ? -1 : 0;
    props.model.setUserLike(dokId, value);

    function reloadLikesACB() {
      props.model.searchForLikesForDoc(dokId);
    }
    function failedACB(error) {
      console.error("Could not change vote:", error);
      props.model.setUserLike(dokId, previous);
    }

    const save = value === 0 ? removeUserLike(dokId) : castUserLike(dokId, value);
    save.then(reloadLikesACB).catch(failedACB);
  }

  return (
    <UserLikeView
      onLikeClickACB={onLikeClickACB}
      onDislikeClickACB={onDislikeClickACB}
      likesCount={likesCount}
      dislikesCount={dislikesCount}
      userHasLiked={userHasLiked}
      userHasDisliked={userHasDisliked}
      likeButtonsDisabled={!props.model.loggedIn || !dokId}
      />
  );
});
