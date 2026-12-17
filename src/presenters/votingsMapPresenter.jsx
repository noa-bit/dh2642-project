import { observer } from "mobx-react-lite";
import { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { VotingsMapView } from "../views/votingsMapView.jsx";
import { parties, findParty } from "../products/parties.js";
import { getVoteCategory, getConstituencyIndex } from "../products/utilities.js";

export const VotingsMapPresenter = observer(
  function VotingsMapPresenter(props){
    // Bara riktiga voteringar: tom lista tills en votering har laddats
    const members = props.currentDoc?.ledamoter || [];
    console.log("LEDAMÖTER I VOTERINGEN:", members.slice(0, 3));
    const loaded = members.length > 0;

    const navigate = useNavigate();

    // Partivy: ledamöterna grupperas efter parti i stället för valkrets
    const groupByParty = Boolean(props.partyView);

    // Ledamotslistan behövs för porträtten i tooltipen
    useEffect(() => {
      if (props.model && props.model.peopleArr.length === 0) {
        props.model.searchForPeople();
      }
    }, [props.model]);

    // Porträttet slås upp på ledamotens id. Ledamöter som inte längre sitter i riksdagen
    // finns inte i listan: deras bild och tidigare parti hämtas när man hovrar (formerMembers).
    const peopleById = new Map(
      (props.model?.peopleArr || []).map(person => [
        person.intressent_id,
        person
      ])
    );

    function withPictureACB(member) {
      const person = peopleById.get(member.intressent_id);
      const former = props.model?.formerMembers?.[member.intressent_id];

      return {
        ...member,
        voteCategory: getVoteCategory(member.rost),
        bild: person?.bild_url_192 || former?.bild || null,
        // Partilösa visas som "Politisk vilde (tidigare SD)" när det tidigare partiet är känt
        partyText: member.parti !== "-" ? member.parti
          : former?.formerParty ? "Politisk vilde (tidigare " + former.formerParty + ")"
          : "Politisk vilde",
        partyLogo: findParty(member.parti)?.squareLogo || null,
        seatGroup: groupByParty ? member.parti : member.valkrets,
        // Kantens färg i partivyn
        partyColor: findParty(member.parti)?.color || null
      };
    }

    // Mäter röstkartans bredd och berättar den för MainPresenter (så att kalendern kan bli lika bred)
    const fanRef = useRef(null);
    // Körs om när kartan dyker upp (den finns inte medan voteringen laddas)
    useEffect(observeFanWidthACB, [loaded]);

    return (
      <VotingsMapView
        fanRef={fanRef}
        members={members.map(withPictureACB).sort(bySeatOrderACB)}
        partyFilters={props.partyFilters}
        partyView={groupByParty}
        hoveredParty={groupByParty ? props.model.mapHoveredParty : null}
        onHoverPartyACB={onHoverPartyACB}
        onHoverMemberACB={onHoverMemberACB}
        constituencyFilters={props.constituencyFilters}
        voteFilter={props.voteFilter}
        loaded={loaded}
        stale={props.stale}
        pending={props.pending}
        selectSeatACB={selectSeatACB}
        selectedSeat={props.selectedSeat}/>
    );

    // Partivyn: kortet bredvid kartan visar hur partiet man hovrar över har röstat
    function onHoverPartyACB(code){
      if (groupByParty && code !== props.model.mapHoveredParty) props.model.setMapHoveredParty(code);
    }

    // Hämtar bild och tidigare parti för ledamöter som inte sitter kvar (eller är partilösa).
    // Väntar tills ledamotslistan har laddats, annars ser alla ut att saknas.
    function onHoverMemberACB(member){
      const peopleLoaded = props.model?.peopleArr?.length > 0;
      if (!peopleLoaded) return;
      if (!peopleById.has(member.intressent_id) || member.parti === "-") {
        props.model.lookUpFormerMember(member.intressent_id);
      }
    }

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

    // Kartan visar hur ledamöterna sitter: en sektor per valkrets, i officiell ordning
    // (Stockholms kommun längst till vänster), och inom valkretsen efter bänknummer, så att
    // de som sitter längst fram (t.ex. partiledarna) hamnar längst in i sin sektor.
    // I partivyn är det i stället en sektor per parti, i samma ordning som i
    // partilistan (V längst till vänster, SD längst till höger).
    function bySeatOrderACB(a, b){
      if (groupByParty) {
        return (getPartyIndex(a.parti) - getPartyIndex(b.parti)) ||
          a.parti.localeCompare(b.parti, "sv") ||
          (a.bank - b.bank);
      }
      return (getConstituencyIndex(a.valkrets) - getConstituencyIndex(b.valkrets)) ||
        (a.bank - b.bank);
    }

    // Klick på ett säte öppnar ledamotens ruta som overlay här på startsidan
    // (?rep=<id> i adressen, som visas av RepPresenter i app.jsx)
    function selectSeatACB(seat) {
      props.selectMemberSeatACB(seat);

      const member = members.find(m => m.bank === seat);

      if (member?.intressent_id) {
        navigate({
          search:
            "?rep=" + encodeURIComponent(member.intressent_id) +
            "&repParty=" + encodeURIComponent(member.parti || "")
        });
      }
    }
  }
);

// Partiets plats i partilistan. Ledamöter utan parti hamnar sist.
function getPartyIndex(code){
  const index = parties.findIndex(party => party.code === code);
  return index === -1 ? parties.length : index;
}
