import { observer } from "mobx-react-lite";
import { useParams } from "react-router-dom";
import { useEffect } from "react";
import { RepView } from "../views/repView.jsx";

const RepPresenter = observer(function RepPresenter(props) {
  const { personId } = useParams();

  useEffect(() => {
    if (personId) {
      props.model.searchForPerson(personId);
    } else if (props.model.peopleArr?.length === 0) {
      props.model.searchForPeople();
    }
  }, [props.model, personId]);

  const allPeople = props.model.peopleArr || [];
  const today = new Date().toISOString().slice(0, 10);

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

  const currentMembers = allPeople.filter(person =>
    getAssignments(person).some(assignment =>
      assignment.typ === "kammaruppdrag" &&
      assignment.roll_kod === "Riksdagsledamot" &&
      isActive(assignment)
    )
  );

  const person = personId
    ? (
        props.model.currentPerson?.intressent_id === personId
          ? props.model.currentPerson
          : allPeople.find(p => p.intressent_id === personId)
      )
    : null;

  // Räkna ut ålder från födelsedatum eller födelseår
  function getAge(birthDate) {
    if (!birthDate) return null;

    const birthYear = Number(String(birthDate).slice(0, 4));
    if (!birthYear || Number.isNaN(birthYear)) return null;

    // Om API:et bara ger födelseår blir åldern ungefärlig
    if (String(birthDate).length === 4) {
      return `${new Date().getFullYear() - birthYear} år (ungefär)`;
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
    const chamberAssignments = getAssignments(person).filter(
      assignment =>
        assignment.typ === "kammaruppdrag" &&
        assignment.roll_kod === "Riksdagsledamot" &&
        assignment.from
    );

    if (chamberAssignments.length === 0) return null;

    const firstStart = chamberAssignments
      .map(assignment => assignment.from.slice(0, 10))
      .sort()[0];

    const startYear = Number(firstStart.slice(0, 4));
    const years = new Date().getFullYear() - startYear;

    return `Sedan ${startYear} (${years} år)`;
  }

  function getPersonInfo(person) {
    if (!person) return null;

    const assignments = getAssignments(person);
    const activeAssignments = assignments.filter(isActive);

    // Visa aktiva uppdrag utöver själva riksdagsuppdraget
    const otherAssignments = activeAssignments.filter(
      assignment =>
        assignment.typ !== "kammaruppdrag" ||
        assignment.roll_kod !== "Riksdagsledamot"
    );

    return {
      age: getAge(person.fodd),
      gender: person.kon || "Uppgift saknas",
      timeInParliament: getTimeInParliament(person),
      assignments: otherAssignments.map(assignment => {
        const assignmentName =
          Array.isArray(assignment.uppgift)
            ? assignment.uppgift.join(", ")
            : assignment.uppgift;

        return {
          role: assignment.roll_kod || "Uppdrag",
          organization:
            assignment.organ ||
            assignmentName ||
            assignment.organ_kod ||
            "",
          type: assignment.typ
        };
      })
    };
  }

  return (
    <RepView
      person={person}
      personId={personId}
      people={currentMembers}
      personInfo={getPersonInfo(person)}
    />
  );
});

export { RepPresenter };
