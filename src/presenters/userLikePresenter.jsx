import { observer } from "mobx-react-lite";
import { UserLikeView } from "../views/userLikeView.jsx";
import { castUserLike, removeUserLike } from "../products/firestoreSource.js";

// Gilla/ogilla den valda voteringen. Rösten sparas bara i användarens eget
// users-dokument (det enda Firestore-reglerna tillåter), så siffran mellan pilarna
// är den egna rösten: 1 (upp), -1 (ner) eller 0.
export const UserLikePresenter = observer(function UserLikePresenter(props){
  const dokId = props.model.currentDocId;
  const userHasLiked = props.model.userLikes.liked.includes(dokId);
  const userHasDisliked = props.model.userLikes.disliked.includes(dokId);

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

    const save = value === 0 ? removeUserLike(dokId) : castUserLike(dokId, value);
    save.catch((error) => {
      console.error("Could not change vote:", error);
      props.model.setUserLike(dokId, previous);
    });
  }

  return (
    <UserLikeView
      onLikeClickACB={onLikeClickACB}
      onDislikeClickACB={onDislikeClickACB}
      likesCount={userHasLiked ? 1 : 0}
      dislikesCount={userHasDisliked ? 1 : 0}
      userHasLiked={userHasLiked}
      userHasDisliked={userHasDisliked}
      likeButtonsDisabled={!props.model.loggedIn || !dokId}
      />
  );
});
