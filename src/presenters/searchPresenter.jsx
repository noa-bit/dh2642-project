import { observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { DocSearchBarView } from "../views/docSearchBarView.jsx";
import { DocSearchBarResultView } from "../views/docSearchBarResultView.jsx";
import { getRiksdagenSearchLink } from "../products/utilitiesModel.js";

// Sökfältet i menyn (se menuPresenter.jsx). Fältet fälls ut när man hovrar över
// förstoringsglaset (eller klickar, på pekskärm) och fälls ihop när musen lämnar det,
// om det är tomt och man inte skriver i det.
// Efter en sökning visas resultaten i en ruta under. Klickar man på ett resultat
// öppnas voteringen på startsidan. Escape eller ett klick utanför stänger rutan,
// och fältet fälls ihop om det är tomt.
const SearchPresenter = observer(function SearchPresenter(props) {
  const navigate = useNavigate();
  const location = useLocation();
  const [expanded, setExpanded] = useState(Boolean(props.model.docSearchBarQuery));
  const [resultsOpen, setResultsOpen] = useState(false);
  const hovered = useRef(false);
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
    <div
      className={"menuSearch" + (expanded ? " expanded" : "")}
      onMouseEnter={mouseEnterACB}
      onMouseLeave={mouseLeaveACB}>
      {/* Platsen i menyn är bara glasets storlek; fältet fälls ut ovanpå,
          så att resten av menyn (loggan, "Logga in") står still */}
      <div className="menuSearchSlot">
        <DocSearchBarView
          query={query}
          expanded={expanded}
          onSearchACB={onDocSearchBarSearchACB}
          onIconACB={onIconACB}
          onInputClickACB={onInputClickACB}
          onBlurACB={collapseIfUnusedACB}/>
      </div>
      {resultsOpen && query && (
        <div className="search-panel" aria-label="Sökresultat">
          <DocSearchBarResultView
            resultArr={props.model.docSearchBarSearchVotingDocsArr}
            onChooseDocumentACB={onChooseDocumentACB}
            triedToSearch={true}
            loading={!promiseState.data && !promiseState.error}
            docLink={getRiksdagenSearchLink(query)}/>
        </div>
      )}
    </div>
  );

  function mouseEnterACB(){
    hovered.current = true;
    setExpanded(true);
  }

  function mouseLeaveACB(){
    hovered.current = false;
    collapseIfUnusedACB();
  }

  // Fäll ihop när fältet är tomt, inte har fokus och musen inte är över det
  function collapseIfUnusedACB(){
    // Vänta en bildruta: vid blur har fokus inte flyttats än
    requestAnimationFrame(() => {
      const input = document.getElementById("doc-search-input");
      if (hovered.current || !input || input.value.trim() || document.activeElement === input) return;
      setExpanded(false);
    });
  }

  // Stäng resultaten; fäll ihop fältet om inget är sökt
  function closeACB(){
    setResultsOpen(false);
    const input = document.getElementById("doc-search-input");
    if (!input?.value.trim()) setExpanded(false);
  }

  // Förstoringsglaset: sök om det står något i fältet, annars ställ markören i det
  function onIconACB(text){
    setExpanded(true);
    if (text) onDocSearchBarSearchACB(text);
    else requestAnimationFrame(() => document.getElementById("doc-search-input")?.focus());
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
