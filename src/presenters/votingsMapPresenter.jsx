import { observer } from "mobx-react-lite";
import { useRef, useEffect } from "react";
import { VotingsMapView } from "../views/votingsMapView.jsx";
import { findParty } from "../products/parties.js";

export const VotingsMapPresenter = observer(
  function VotingsMapPresenter(props){
    // Bara riktiga voteringar: tom lista tills en votering har laddats
    const members = props.currentDoc?.ledamoter || [];
    const loaded = members.length > 0;

    // Ledamotslistan behövs för porträtten i tooltipen
    useEffect(() => {
      if (props.model && props.model.peopleArr.length === 0) {
        props.model.searchForPeople();
      }
    }, [props.model]);

    // Voteringen har bara namn och parti, så porträttet slås upp på "Förnamn Efternamn|parti".
    // Ledamöter som inte längre sitter i riksdagen finns inte i listan och får ingen bild.
    const peopleByName = new Map(
      (props.model?.peopleArr || []).map(person => [
        person.tilltalsnamn + " " + person.efternamn + "|" + person.parti,
        person
      ])
    );

    function withPictureACB(member){
      const person = peopleByName.get(member.namn + "|" + member.parti);
      return {
        ...member,
        bild: person?.bild_url_192 || null,
        partyLogo: findParty(member.parti)?.squareLogo || null
      };
    }

    // Mäter röstkartans bredd och berättar den för MainPresenter (så att kalendern kan bli lika bred)
    const fanRef = useRef(null);
    // Körs om när kartan dyker upp (den finns inte medan voteringen laddas)
    useEffect(observeFanWidthACB, [loaded]);

    return (
      <VotingsMapView
        fanRef={fanRef}
        members={[...members].sort(byBankACB).map(withPictureACB)}
        // Med partifilter räknar förklaringen bara det partiets röster
        voteCounts={countVotes(
          props.partyFilter ? members.filter(m => m.parti === props.partyFilter) : members
        )}
        partyFilter={props.partyFilter}
        loaded={loaded}
        selectSeatACB={selectSeatACB}
        selectedSeat={props.selectedSeat}/>
    );

    function observeFanWidthACB(){
      if (!fanRef.current || !props.onFanWidthChangeACB) return;
      function fanResizedACB(entries){
        props.onFanWidthChangeACB(Math.round(entries[0].contentRect.width));
      }
      const observer = new ResizeObserver(fanResizedACB);
      observer.observe(fanRef.current);
      return function stopObservingACB(){
        observer.disconnect();
      };
    }

    function countVotes(list){
      const counts = { "Ja": 0, "Nej": 0, "Avstår": 0, "Frånvarande": 0 };
      list.forEach(function countACB(member){
        const key = (member.rost in counts) ? member.rost : "Frånvarande";
        counts[key] = counts[key] + 1;
      });
      return counts;
    }

    function byBankACB(a, b){
      return a.bank - b.bank;
    }

    function selectSeatACB(seat){
      props.selectMemberSeatACB(seat);
    }
  }
);
