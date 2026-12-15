import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthView } from "../views/authView.jsx";
import {
  registerUser,
  loginUser,
  logoutUser,
  observeAuthState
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

  useEffect(() => {
    const unsubscribe = observeAuthState((currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  function onEmailChangeACB(event) {
    setEmail(event.target.value);
  }

  function onPasswordChangeACB(event) {
    setPassword(event.target.value);
  }

  function onSwitchModeACB() {
    setMode((currentMode) =>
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
      } else {
        await loginUser(email, password);
      }

      setPassword("");
      props.model.setLoggedIn(true);
      // Tillbaka till sidan man var på innan man gick till inloggningen
      navigate(location.state?.from || "/", { replace: true });
    } catch (firebaseError) {
      setError(getAuthErrorMessage(firebaseError.code));
    } finally {
      setLoading(false);
    }
  }

  async function onLogoutACB() {
    setError("");

    try {
      await logoutUser();
      props.model.setLoggedIn(false);
    } catch (firebaseError) {
      setError(getAuthErrorMessage(firebaseError.code));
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
      onLogoutACB={onLogoutACB}
    />
  );
});

function getAuthErrorMessage(code) {
  switch (code) {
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

    default:
      return "Något gick fel. Försök igen.";
  }
}
