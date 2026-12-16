import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { DocSearchBarView } from "../views/docSearchBarView.jsx";
import { DocSearchBarResult } from "../views/docSearchBarResultView.jsx";
import { getRiksdagenSearchLink } from "../products/utilities.js";

// Sökfältet i menyn (se menuPresenter.jsx). Förstoringsglaset fäller ut fältet;
// efter en sökning visas resultaten i en ruta under. Klickar man på ett resultat
// öppnas voteringen på startsidan. Escape eller ett klick utanför stänger rutan,
// och fältet fälls ihop om det är tomt.
const SearchPresenter = observer(function SearchPresenter(props) {
  const navigate = useNavigate();
  const location = useLocation();
  const [expanded, setExpanded] = useState(Boolean(props.model.docSearchBarQuery));
  const [resultsOpen, setResultsOpen] = useState(false);
  const query = props.model.docSearchBarQuery;
  const promiseState = props.model.docSearchBarSearchPromiseState;

  useEffect(() => { setResultsOpen(false); }, [location.pathname]);

  useEffect(() => {
    function keyACB(event) {
      if (event.key === "Escape" && event.target.closest?.(".menuSearch")) {
        closeACB();
        event.target.blur();
      }
    }
    function clickACB(event) {
      if (!event.target.closest(".menuSearch")) closeACB();
    }
    document.addEventListener("keydown", keyACB);
    document.addEventListener("mousedown", clickACB);
    return () => {
      document.removeEventListener("keydown", keyACB);
      document.removeEventListener("mousedown", clickACB);
    };
  }, []);

  return (
    <div className={"menuSearch" + (expanded ? " expanded" : "")}>
      {/* Platsen i menyn är bara glasets storlek; fältet fälls ut ovanpå,
          så att resten av menyn (loggan, "Logga in") står still */}
      <div className="menuSearchSlot">
        <DocSearchBarView
          query={query}
          expanded={expanded}
          onSearchACB={onDocSearchBarSearchACB}
          onIconACB={onIconACB}
          onInputClickACB={onInputClickACB}/>
      </div>
      {resultsOpen && query && (
        <div className="search-panel" aria-label="Sökresultat">
          <DocSearchBarResult
            resultArr={props.model.docSearchBarSearchVotingDocsArr}
            onChooseDocumentACB={onChooseDocumentACB}
            triedToSearch={true}
            loading={!promiseState.data && !promiseState.error}
            docLink={getRiksdagenSearchLink(query)}/>
        </div>
      )}
    </div>
  );

  // Stäng resultaten; fäll ihop fältet om inget är sökt
  function closeACB(){
    setResultsOpen(false);
    const input = document.getElementById("doc-search-input");
    if (!input?.value.trim()) setExpanded(false);
  }

  // Förstoringsglaset: fäll ut fältet, sök om det står något i det, annars fäll ihop
  function onIconACB(text){
    if (!expanded) {
      setExpanded(true);
      requestAnimationFrame(() => document.getElementById("doc-search-input")?.focus());
    } else if (text) {
      onDocSearchBarSearchACB(text);
    } else {
      setExpanded(false);
    }
  }

  function onDocSearchBarSearchACB(text){
    props.model.setDocSearchBarQuery(text);

    if (text){
      props.model.searchForDocSearchBarVotingDocs();
      setResultsOpen(true);
    } else {
      setResultsOpen(false);
    }
  }

  // Klickar man i fältet igen visas de senaste resultaten
  function onInputClickACB(){
    if (query) setResultsOpen(true);
  }

  async function onChooseDocumentACB(id, date){
    // Stäng rutan och byt sida direkt; startsidan visar laddningen medan voteringen hämtas
    setResultsOpen(false);
    document.activeElement?.blur();
    navigate("/");
    window.scrollTo(0, 0);
    await props.model.chooseDocument(id);
    props.model.setSelectedDate(date);
  }
});

export { SearchPresenter };
