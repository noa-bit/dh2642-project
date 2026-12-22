
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthView } from "../views/authView.jsx";
import { getUserLikedDocs } from "../products/firestoreService.js";
import {
  registerUser,
  loginUser,
  loginWithGoogle,
  logoutUser,
  observeAuthState,
  authCurrentUser
} from "../products/authModel.js";

export const AuthPresenter = observer(function AuthPresenter(props) {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [likedDocs, setLikedDocs] = useState(null);

  // Lyssna på ändringar i Firebase Authentication.
  useEffect(() => {
    const unsubscribe = observeAuthState(async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setLikedDocs(null);
        props.model.setLoggedIn(false);
        setAuthReady(true);
        return;
      }

      try {
        await currentUser.reload();

        if (currentUser.emailVerified) {
          setUser(currentUser);
          props.model.setLoggedIn(true);
        } else {
          setUser(null);
          props.model.setLoggedIn(false);
          await logoutUser();
        }
      } catch (error) {
        setUser(null);
        props.model.setLoggedIn(false);
      }

      setAuthReady(true);
    });

    return unsubscribe;
  }, [props.model]);

  // Uppdatera verifieringsstatus när användaren kommer tillbaka till fliken.
  useEffect(() => {
    async function refreshAuthACB() {
      const currentUser = authCurrentUser();

      if (!currentUser) return;

      try {
        await currentUser.reload();

        if (currentUser.emailVerified) {
          setUser(currentUser);
          props.model.setLoggedIn(true);
        } else {
          setUser(null);
          props.model.setLoggedIn(false);
          await logoutUser();
        }
      } catch (error) {
        console.error("Kunde inte uppdatera auth-status:", error);
      }
    }

    function onVisibilityChangeACB() {
      if (document.visibilityState === "visible") {
        refreshAuthACB();
      }
    }

    document.addEventListener(
      "visibilitychange",
      onVisibilityChangeACB
    );

    window.addEventListener("focus", refreshAuthACB);

    return () => {
      document.removeEventListener(
        "visibilitychange",
        onVisibilityChangeACB
      );
      window.removeEventListener("focus", refreshAuthACB);
    };
  }, [props.model]);

  // Hämta användarens sparade voteringar.
  useEffect(() => {
    if (!user) {
      setLikedDocs(null);
      return;
    }

    let current = true;
    setLikedDocs(null);

    getUserLikedDocs(user.uid)
      .then(docs => {
        if (current) setLikedDocs(docs);
      })
      .catch(() => {
        if (current) {
          setLikedDocs({
            liked: [],
            disliked: [],
            failed: true
          });
        }
      });

    return () => {
      current = false;
    };
  }, [user?.uid]);

  function getVotingItems(ids, direction) {
    return [...ids].reverse().map(id => {
      const voting = props.model.votingDocsArr.find(
        d => d.dok_id === id
      );

      if (!voting) return { id, direction, title: id };

      const punkt = Number(voting.tempbeteckning) || 0;

      return {
        id,
        direction,
        title:
          voting.undertitel ||
          (voting.titel || "").replace(/^Omröstning:\s*/, ""),
        beteckning: voting.beteckning,
        punkt,
        date: voting.datum
      };
    });
  }

  function onOpenVotingACB(item) {
    if (item.date) props.model.setSelectedDate(item.date);
    props.model.chooseDocument(item.id);
    navigate("/");
  }

  function onEmailChangeACB(event) {
    setEmail(event.target.value);
  }

  function onPasswordChangeACB(event) {
    setPassword(event.target.value);
  }

  function onSwitchModeACB() {
    setMode(currentMode =>
      currentMode === "login" ? "register" : "login"
    );
    setError("");
  }

  async function onSubmitACB(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        await registerUser(email, password);

        setPassword("");
        setError(
          "Ett verifieringsmejl har skickats till din e-postadress. Klicka på länken innan du loggar in."
        );
        setMode("login");
        return;
      }

      await loginUser(email, password);

      setPassword("");
      props.model.setLoggedIn(true);
      navigate(location.state?.from || "/", { replace: true });
    } catch (firebaseError) {
      setError(getAuthErrorMessage(firebaseError));
    } finally {
      setLoading(false);
    }
  }

  // Logga in med Google.
  async function onGoogleLoginACB() {
    setError("");
    setLoading(true);

    try {
      await loginWithGoogle();

      props.model.setLoggedIn(true);
      navigate(location.state?.from || "/", { replace: true });
    } catch (firebaseError) {
      setError(getAuthErrorMessage(firebaseError));
    } finally {
      setLoading(false);
    }
  }

  async function onLogoutACB() {
    setError("");

    try {
      await logoutUser();
      setUser(null);
      setLikedDocs(null);
      props.model.setLoggedIn(false);
    } catch (firebaseError) {
      setError(getAuthErrorMessage(firebaseError));
    }
  }

  if (!authReady) {
    return <p>Kontrollerar inloggning...</p>;
  }

  return (
    <AuthView
      user={user}
      email={email}
      password={password}
      mode={mode}
      error={error}
      loading={loading}
      onEmailChangeACB={onEmailChangeACB}
      onPasswordChangeACB={onPasswordChangeACB}
      onSwitchModeACB={onSwitchModeACB}
      onSubmitACB={onSubmitACB}
      onGoogleLoginACB={onGoogleLoginACB}
      onLogoutACB={onLogoutACB}
      upVoted={likedDocs ? getVotingItems(likedDocs.liked, "up") : null}
      downVoted={likedDocs ? getVotingItems(likedDocs.disliked, "down") : null}
      likesFailed={Boolean(likedDocs?.failed)}
      onOpenVotingACB={onOpenVotingACB}
    />
  );
});

function getAuthErrorMessage(firebaseError) {
  if (
    firebaseError.message?.includes("Du måste verifiera din e-postadress")
  ) {
    return firebaseError.message;
  }

  switch (firebaseError.code) {
    case "auth/email-already-in-use":
      return "Det finns redan ett konto med den e-postadressen.";

    case "auth/invalid-email":
      return "E-postadressen är inte giltig.";

    case "auth/weak-password":
      return "Lösenordet är för svagt. Använd minst 6 tecken.";

    case "auth/user-not-found":
    case "auth/invalid-credential":
      return "Fel e-postadress eller lösenord.";

    case "auth/wrong-password":
      return "Fel lösenord.";

    case "auth/too-many-requests":
      return "För många försök. Försök igen senare.";

    case "auth/network-request-failed":
      return "Nätverksfel. Kontrollera din internetanslutning.";

    case "auth/popup-closed-by-user":
      return "Google-inloggningen avbröts.";

    case "auth/popup-blocked":
      return "Webbläsaren blockerade inloggningsfönstret. Tillåt popup-fönster och försök igen.";

    case "auth/account-exists-with-different-credential":
      return "Det finns redan ett konto med denna e-postadress via en annan inloggningsmetod.";

    default:
      return firebaseError.message || "Något gick fel. Försök igen.";
  }
}
