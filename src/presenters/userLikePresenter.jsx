import { observer } from "mobx-react-lite";
import { UserLikeView } from "../views/userLikeView.jsx";
import { castUserLike, removeUserLike } from "../products/firestoreService.js";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// Gilla/ogilla den valda voteringen. Siffrorna är det totala antalet gillanden och
// ogillanden från alla användare (votings/<dokId>/likes).
export const UserLikePresenter = observer(function UserLikePresenter(props){
  const dokId = props.model.currentDocId;
  const userHasLiked = props.model.userLikes.liked.includes(dokId);
  const userHasDisliked = props.model.userLikes.disliked.includes(dokId);
  const likes = props.model.likesForDoc;
  const likesCount = likes.filter(like => like.value === 1).length;
  const dislikesCount = likes.filter(like => like.value === -1).length;
  const navigate = useNavigate();
  const location = useLocation();

  // Utloggad: ett klick på en pil visar en ruta om att man måste logga in
  const [loginPromptOpen, setLoginPromptOpen] = useState(false);
  const likeRef = useRef(null);
  useEffect(closePromptOutsideACB, [loginPromptOpen]);
  // Rutan behövs inte längre när man loggat in eller bytt votering
  useEffect(() => { setLoginPromptOpen(false); }, [props.model.loggedIn, dokId]);

  // Hämta voteringens röster när en annan votering väljs
  useEffect(() => {
    if (dokId) props.model.searchForLikesForDoc(dokId);
  }, [dokId]);

  function onLikeClickACB() {
    if (!props.model.loggedIn) return setLoginPromptOpen(true);
    changeVote(userHasLiked ? 0 : 1);
  }

  function onDislikeClickACB() {
    if (!props.model.loggedIn) return setLoginPromptOpen(true);
    changeVote(userHasDisliked ? 0 : -1);
  }

  // Till inloggningssidan, som skickar tillbaka hit efteråt (samma som "Logga in" i menyn)
  function onLoginACB() {
    navigate("/login", { state: { from: location.pathname + location.search } });
  }

  function onClosePromptACB() {
    setLoginPromptOpen(false);
  }

  // Stänger rutan vid klick utanför gilla-knapparna eller med Escape
  function closePromptOutsideACB() {
    if (!loginPromptOpen) return undefined;

    function pointerDownACB(event) {
      if (!likeRef.current?.contains(event.target)) setLoginPromptOpen(false);
    }
    function keyDownACB(event) {
      if (event.key === "Escape") setLoginPromptOpen(false);
    }
    document.addEventListener("pointerdown", pointerDownACB);
    document.addEventListener("keydown", keyDownACB);
    return function stopListeningACB() {
      document.removeEventListener("pointerdown", pointerDownACB);
      document.removeEventListener("keydown", keyDownACB);
    };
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
      likeButtonsDisabled={!dokId}
      loggedIn={props.model.loggedIn}
      likeRef={likeRef}
      loginPromptOpen={loginPromptOpen}
      onLoginACB={onLoginACB}
      onClosePromptACB={onClosePromptACB}
      />
  );
});
