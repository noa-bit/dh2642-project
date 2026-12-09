import { observer } from "mobx-react-lite";
import { useState, useEffect } from "react";
import { MenuView } from "../views/menuView.jsx";

function getCurrentPath() {
  // Ta bort ?rep=... så att menyn bara ser själva sidan
  return window.location.hash.slice(1).split("?")[0] || "/";
}

const MenuPresenter = observer(function MenuPresenter(props) {
  const [currentPath, setCurrentPath] = useState(getCurrentPath());

  useEffect(listenToHashChangeACB, []);

  return (
    <MenuView currentPath={currentPath} onNavigateACB={onNavigateACB} />
  );

  function onNavigateACB(path) {
    window.location.hash = "#" + path;
  }

  function listenToHashChangeACB() {
    function hashChangedACB() {
      setCurrentPath(getCurrentPath());
    }
    window.addEventListener("hashchange", hashChangedACB);
    return function stopListeningACB() {
      window.removeEventListener("hashchange", hashChangedACB);
    };
  }

});

export { MenuPresenter };
