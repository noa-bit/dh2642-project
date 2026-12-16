import { observer } from "mobx-react-lite";
import { useLocation, useNavigate } from "react-router-dom";
import { MenuView } from "../views/menuView.jsx";
import { SearchPresenter } from "./searchPresenter.jsx";

// Ligger inuti routern (se app.jsx), så att aktiv sida alltid stämmer,
// även när sidan byts från koden (t.ex. klick på en votering på partisidan).
const MenuPresenter = observer(function MenuPresenter(props) {
  // pathname innehåller inte ?rep=..., så menyn ser bara själva sidan
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <MenuView 
      currentPath={location.pathname} 
      onNavigateACB={onNavigateACB}
      onLoginACB={onLoginACB}
      loggedIn={props.model.loggedIn}>
      <SearchPresenter model={props.model}/>
    </MenuView>
  );


  function onNavigateACB(path) {
    navigate(path);
  }

  // Inloggningssidan får veta vilken sida man kom ifrån, så att den kan skicka
  // tillbaka dit efter inloggningen. Står man redan på inloggningssidan behålls den
  // sida man kom ifrån från början.
  function onLoginACB() {
    const from = location.pathname === "/login"
      ? location.state?.from
      : location.pathname + location.search;
    navigate("/login", { state: { from: from || "/" } });
  }
});

export { MenuPresenter };
