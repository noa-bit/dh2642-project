import { observer } from "mobx-react-lite";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import { RepView } from "../views/repView.jsx";
import { findParty, getLeaderRole } from "../products/partiesModel.js";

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

  const person = !personId ? null :
    props.model.peopleArr.find(
      p => p.intressent_id === personId
    ) ||
    (props.model.currentPerson?.intressent_id === personId
      ? props.model.currentPerson
      : null);

  const today = new Date().toISOString().slice(0, 10);

  // Röstningen under mandatperioden: för den som sitter i riksdagen nu den pågående
  // perioden, annars den period ledamoten satt sist
  const term = person ? getTerm(person) : null;
  const voteKey = term ? personId + "|" + term.riksmoten.join(",") : null;

  useEffect(() => {
    if (term) props.model.lookUpMemberVotes(personId, term.riksmoten);
  }, [voteKey]);

  if (!personId) return null;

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

  // Mandatperioden (fyra år från valet) som ledamoten satt i sist, som riksmöten
  // ("2022/23" ...) fram till det riksmöte som pågår nu eller då ledamoten slutade.
  // En ny mandatperiod börjar i slutet av september valåret (de avgående slutar den 28:e),
  // och ett nytt riksmöte i september varje år.
  function getTerm(person) {
    const chamberAssignments = getAssignments(person).filter(isChamberSeat);
    const ends = chamberAssignments
      .map(assignment => assignment.tom?.slice(0, 10) || today)
      .sort();
    const lastDay = chamberAssignments.some(isActive) || ends.length === 0
      ? today
      : ends[ends.length - 1];

    const year = Number(lastDay.slice(0, 4));
    const monthDay = lastDay.slice(5);
    // Valår: 2018, 2022, 2026 ... Perioden börjar valåret om dagen är efter starten
    const electionYear = year - (((year - 2) % 4) + 4) % 4;
    const startYear = electionYear === year && monthDay < "10-01" ? electionYear - 4 : electionYear;
    const lastRiksmote = Math.min(monthDay >= "09-01" ? year : year - 1, startYear + 3);

    const riksmoten = [];
    for (let y = startYear; y <= lastRiksmote; y++) {
      riksmoten.push(y + "/" + String(y + 1).slice(2));
    }
    return { startYear, riksmoten };
  }

  // Ledamöter som är lediga från riksdagen (t.ex. statsråd) röstar inte: en ersättare
  // röstar i deras ställe. Då visas en kort text i stället för röststapeln.
  // Ersättaren står i kammaruppdragets uppgift, t.ex.
  // "Hans Eklind 2026-09-28 - 2026-12-04, Hans Eklind 2026-12-04 - 2030-09-23".
  function getLeaveText(person) {
    const current = getAssignments(person).find(
      assignment =>
        assignment.typ === "kammaruppdrag" &&
        assignment.roll_kod === "Riksdagsledamot" &&
        isActive(assignment)
    );
    if (!current) return null;

    const substitute = getSubstitute(current);
    const isMinister = /minister/i.test(person.status || "");
    // Talmannen leder kammarens arbete och röstar inte; en ersättare röstar i stället
    const isSpeaker = getAssignments(person).some(
      assignment => assignment.typ === "talmansuppdrag" && assignment.roll_kod === "Talman" && isActive(assignment)
    );
    if (current.status !== "Ledig" && !substitute && !isMinister && !isSpeaker) return null;

    const name = person.tilltalsnamn + " " + person.efternamn;
    const intro = isMinister
      ? name + " är " + person.status.toLowerCase() + " och därför ledig från riksdagen. Statsråd röstar inte."
      : isSpeaker
        ? name + " är riksdagens talman och röstar därför inte."
        : name + " är ledig från riksdagen.";

    // Ersättaren får en länk till sin egen ruta om hen finns i ledamotslistan
    const substitutePerson = substitute && props.model.peopleArr.find(
      p => p.tilltalsnamn + " " + p.efternamn === substitute
    );
    return {
      intro,
      substitute: substitute ? { name: substitute, id: substitutePerson?.intressent_id || null } : null
    };
  }

  function onOpenRepACB(id) {
    navigate({ search: "?rep=" + encodeURIComponent(id) });
  }

  // Ersättaren vars period gäller i dag, eller null
  function getSubstitute(assignment) {
    const text = getTexts(assignment.uppgift).join(", ");
    const periods = [...text.matchAll(/([^,]+?) (\d{4}-\d{2}-\d{2}) - (\d{4}-\d{2}-\d{2})/g)];
    const now = periods.find(match => match[2] <= today && today <= match[3]);
    return now ? now[1].trim() : null;
  }

  function getVoteStats() {
    const leave = person ? getLeaveText(person) : null;
    if (leave) return { status: "leave", leave, startYear: term.startYear };

    const stats = voteKey ? props.model.memberVoteStats[voteKey] : null;
    if (!stats) return null;
    return { ...stats, startYear: term.startYear };
  }

  // En plats i kammaren: som ordinarie ledamot eller som ersättare
  function isChamberSeat(assignment) {
    return assignment.typ === "kammaruppdrag" &&
      (assignment.roll_kod === "Riksdagsledamot" || /ersättare/i.test(assignment.roll_kod || ""));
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
        // uppgift är text, en lista med text eller ibland tomma objekt (t.ex. talmannens
        // uppdrag har uppgift [{}]): bara texten används, annars blev det "[object Object]"
        const assignmentName = getTexts(assignment.uppgift).join(", ");

        return {
          role: assignment.roll_kod || "Uppdrag",
          organization:
            // "kam" (kammaren) säger inget mer än rollen, t.ex. talmannens uppdrag
            assignmentName || assignment.organ ||
            (assignment.organ_kod !== "kam" ? assignment.organ_kod : "") || ""
        };
      });

    const chamberAssignments = getAssignments(person).filter(isChamberSeat);

    const isCurrentlyMember = chamberAssignments.some(isActive);
    // Ersättare (t.ex. statsrådsersättare) sitter i riksdagen men är inte ordinarie ledamöter
    const isSubstitute = chamberAssignments.some(
      assignment => isActive(assignment) && assignment.roll_kod !== "Riksdagsledamot"
    );

    // Använd partiet från den historiska voteringen om det finns.
    const partyCode = historicalParty ?? person.parti;
    const isWild = partyCode === "-";

    const party = isWild ? null : findParty(partyCode);
    const partyName = party?.name || partyCode;

    let roleTitle;

    if (isWild) {
      roleTitle = "Politisk vilde";
    } else if (isCurrentlyMember && person.status === "Talman") {
      roleTitle = `Talman (${partyName})`;
    } else if (isCurrentlyMember) {
      roleTitle = `${getLeaderRole(person) || (isSubstitute ? "Ersättare" : "Ledamot")} för ${partyName}`;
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
      voteStats={getVoteStats()}
      onOpenRepACB={onOpenRepACB}
      onCloseACB={onCloseACB}
    />
  );
});

// Bara texten i uppdragets uppgift (text, lista med text eller tomma objekt)
function getTexts(uppgift) {
  return (Array.isArray(uppgift) ? uppgift : [uppgift])
    .filter(part => typeof part === "string" && part.trim() !== "");
}

export { RepPresenter };