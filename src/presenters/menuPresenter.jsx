import { observer } from "mobx-react-lite";
import { useLocation, useNavigate } from "react-router-dom";
import { MenuView } from "../views/menuView.jsx";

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
      loggedIn={props.model.loggedIn} />
  );

  function onNavigateACB(path) {
    navigate(path);
  }
});

export { MenuPresenter };
