import { observer } from "mobx-react-lite";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import { RepView } from "../views/repView.jsx";
import { findParty, getLeaderRole } from "../products/parties.js";

const RepPresenter = observer(function RepPresenter(props) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const personId = searchParams.get("rep");
  const historicalParty = searchParams.get("repParty");

  useEffect(() => {
    if (!personId) return;

    const personInList = props.model.peopleArr.find(
      person => person.intressent_id === personId
    );

    const currentPerson = props.model.currentPerson;

    if (
      !personInList &&
      currentPerson?.intressent_id !== personId
    ) {
      props.model.searchForPerson(personId);
    }
  }, [props.model, personId]);

  useEffect(() => {
    if (!personId) return;

    function keyDownACB(event) {
      if (event.key === "Escape") onCloseACB();
    }

    window.addEventListener("keydown", keyDownACB);
    return () => window.removeEventListener("keydown", keyDownACB);
  }, [personId]);

  function onCloseACB() {
    navigate({ search: "" });
  }

  if (!personId) return null;

  const person =
    props.model.peopleArr.find(
      p => p.intressent_id === personId
    ) ||
    (props.model.currentPerson?.intressent_id === personId
      ? props.model.currentPerson
      : null);

  function getAssignments(person) {
    const assignments = person?.personuppdrag?.uppdrag;
    if (!assignments) return [];
    return Array.isArray(assignments) ? assignments : [assignments];
  }

  const today = new Date().toISOString().slice(0, 10);

  function isActive(assignment) {
    const start = assignment.from?.slice(0, 10);
    const end = assignment.tom?.slice(0, 10);

    return (!start || start <= today) && (!end || end >= today);
  }

  function getAge(birthDate) {
    if (!birthDate) return null;

    const birthYear = Number(String(birthDate).slice(0, 4));
    if (!birthYear || Number.isNaN(birthYear)) return null;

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

    const chamberAssignments = getAssignments(person).filter(
      assignment =>
        assignment.typ === "kammaruppdrag" &&
        assignment.roll_kod === "Riksdagsledamot"
    );

    const isCurrentlyMember = chamberAssignments.some(isActive);

    // Använd partiet från den historiska voteringen om det finns.
    const partyCode = historicalParty ?? person.parti;
    const isWild = partyCode === "-";

    const party = isWild ? null : findParty(partyCode);
    const partyName = party?.name || partyCode;

    let roleTitle;

    if (isWild) {
      roleTitle = "Politisk vilde";
    } else if (isCurrentlyMember) {
      roleTitle = `${getLeaderRole(person) || "Ledamot"} för ${partyName}`;
    } else {
      roleTitle = `Före detta riksdagsledamot för ${partyName}`;
    }

    return {
      age: getAge(person.fodd || person.fodd_ar),
      gender: capitalize(person.kon),
      timeInParliament: getTimeInParliament(person),
      roleTitle,
      assignments
    };
  }

  return (
    <RepView
      person={person}
      party={
        historicalParty === "-"
          ? null
          : findParty(historicalParty ?? person?.parti)
      }
      personInfo={getPersonInfo(person)}
      onCloseACB={onCloseACB}
    />
  );
});

export { RepPresenter };