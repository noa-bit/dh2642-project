import { observer } from "mobx-react-lite";
import { useMatch, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useRef } from "react";
import { RepView } from "../views/repView.jsx";
import { findParty, getLeaderRole } from "../products/parties.js";

// Visar en ledamot som overlay ovanpå den sida man står på.
// Öppnas genom att lägga till ?rep=<intressent_id> i adressen.
// props.inline: visas inuti ledamotssektionen på partisidan i stället för
// mitt på skärmen. Den globala varianten visas då inte på partisidan.
const RepPresenter = observer(function RepPresenter(props) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  // Båda hooks måste anropas varje rendering (inte inuti ||)
  const partyRootMatch = useMatch("/party");
  const partyCodeMatch = useMatch("/party/:partyCode");
  const onPartyPage = Boolean(partyRootMatch || partyCodeMatch);
  const overlayRef = useRef(null);
  const handledHere = props.inline ? true : !onPartyPage;
  const personId = handledHere ? searchParams.get("rep") : null;

  useEffect(() => {
    if (personId && props.model.peopleArr.length === 0) {
      props.model.searchForPeople();
    }
  }, [props.model, personId]);

  // Stäng med Escape
  useEffect(() => {
    if (!personId) return;

    function keyDownACB(event) {
      if (event.key === "Escape") onCloseACB();
    }

    // På partisidan finns ingen bakgrund att klicka på, så stäng vid klick utanför rutan
    function pointerDownACB(event) {
      // Element med data-keeps-rep-open (t.ex. "visa mer") stänger inte rutan
      if (event.target.closest("[data-keeps-rep-open]")) return;

      if (overlayRef.current && !overlayRef.current.contains(event.target)) {
        onCloseACB();
      }
    }

    window.addEventListener("keydown", keyDownACB);
    if (props.inline) window.addEventListener("pointerdown", pointerDownACB);

    return () => {
      window.removeEventListener("keydown", keyDownACB);
      window.removeEventListener("pointerdown", pointerDownACB);
    };
  }, [personId, props.inline]);

  // Scrolla bara om rutan hamnar helt utanför skärmen (t.ex. vid direktlänk).
  // Annars stannar man där man är.
  useEffect(() => {
    if (!personId || !props.inline || !overlayRef.current) return;

    const rect = overlayRef.current.getBoundingClientRect();
    if (rect.top > window.innerHeight || rect.bottom < 0) {
      overlayRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [personId, props.inline]);

  if (!personId) return null;

  const today = new Date().toISOString().slice(0, 10);
  const person =
    (props.model.peopleArr || []).find(p => p.intressent_id === personId) ||
    null;

  function getAssignments(person) {
    const assignments = person?.personuppdrag?.uppdrag;
    if (!assignments) return [];
    return Array.isArray(assignments) ? assignments : [assignments];
  }

  function isActive(assignment) {
    const start = assignment.from?.slice(0, 10);
    const end = assignment.tom?.slice(0, 10);

    return (!start || start <= today) && (!end || end >= today);
  }

  // Räkna ut ålder från födelsedatum eller födelseår
  function getAge(birthDate) {
    if (!birthDate) return null;

    const birthYear = Number(String(birthDate).slice(0, 4));
    if (!birthYear || Number.isNaN(birthYear)) return null;

    // Om API:et bara ger födelseår blir åldern ungefärlig
    if (String(birthDate).length === 4) {
      return `${new Date().getFullYear() - birthYear} år`;
    }

    const birth = new Date(birthDate);
    const now = new Date();

    let age = now.getFullYear() - birth.getFullYear();

    if (
      now.getMonth() < birth.getMonth() ||
      (now.getMonth() === birth.getMonth() &&
        now.getDate() < birth.getDate())
    ) {
      age--;
    }

    return `${age} år`;
  }

  function getTimeInParliament(person) {
    const starts = getAssignments(person)
      .filter(
        assignment =>
          assignment.typ === "kammaruppdrag" &&
          assignment.roll_kod === "Riksdagsledamot" &&
          assignment.from
      )
      .map(assignment => assignment.from.slice(0, 10))
      .sort();

    if (starts.length === 0) return null;

    return `Sedan ${starts[0].slice(0, 4)}`;
  }

  function capitalize(text) {
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
  }

  function getPersonInfo(person) {
    if (!person) return null;

    // Visa aktiva uppdrag utöver själva riksdagsuppdraget
    const assignments = getAssignments(person)
      .filter(isActive)
      .filter(
        assignment =>
          assignment.typ !== "kammaruppdrag" ||
          assignment.roll_kod !== "Riksdagsledamot"
      )
      .map(assignment => {
        const assignmentName = Array.isArray(assignment.uppgift)
          ? assignment.uppgift.join(", ")
          : assignment.uppgift;

        return {
          role: assignment.roll_kod || "Uppdrag",
          organization:
            assignmentName || assignment.organ || assignment.organ_kod || ""
        };
      });

    return {
      age: getAge(person.fodd),
      gender: capitalize(person.kon),
      timeInParliament: getTimeInParliament(person),
      role: getLeaderRole(person) || "Ledamot",
      assignments
    };
  }

  function onCloseACB() {
    navigate({ search: "" });
  }

  return (
    <RepView
      person={person}
      party={findParty(person?.parti)}
      personInfo={getPersonInfo(person)}
      inline={props.inline}
      position={props.position}
      overlayRef={overlayRef}
      onCloseACB={onCloseACB}
    />
  );
});

export { RepPresenter };
