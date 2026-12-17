
import { observer } from "mobx-react-lite";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { PartyView } from "../views/partyView.jsx";
import { searchDocument } from "../products/govSource.js";
import { parseHtmlToJson, currentTermRiksmoten } from "../products/utilities.js";
import { parties, ALL_PARTIES, getAssignments, getLeaderRole } from "../products/parties.js";

// Antal ledamöter som visas från början och per klick på "visa mer"
// Rutnätet har 6 kolumner och varje ledarkort tar 2x2 rutor. Från början visas
// två fulla rader: 12 rutor minus 4 per ledare (1 ledare -> 8, 2 språkrör -> 4).
const MEMBERS_PER_PAGE = 12;

function initialMemberCount(leaderCount) {
  return Math.max(MEMBERS_PER_PAGE - 4 * leaderCount, 0);
}

// Sorteringar för ledamöterna (val i rullgardinen). ascending: riktningen när man väljer sorteringen.
// Pilen bredvid vänder riktningen: ↓ = högst först (Ö–A, äldst), ↑ = lägst först (A–Ö, yngst)
// allPartiesOnly: bara på sidan för alla partier (partiordning V ... SD, som i riksdagen)
const SORT_OPTIONS = [
  { key: "attendance", label: "Närvaro", ascending: false },
  { key: "name", label: "Namn", ascending: true },
  { key: "age", label: "Ålder", ascending: true },
  { key: "party", label: "Parti", ascending: true, allPartiesOnly: true }
];

// Standard: närvaro, högst först
const DEFAULT_SORT = SORT_OPTIONS[0];

// Partiloggorna med rutan för alla partier i mitten: V S MP C [alla] L M KD SD
const NAV_PARTIES = [...parties.slice(0, 4), ALL_PARTIES, ...parties.slice(4)];

const PartyPresenter = observer(function PartyPresenter(props) {
  console.log("PARTYPRESENTER KÖRS!");

  const { partyCode } = useParams();
  const navigate = useNavigate();

  const [documentTitles, setDocumentTitles] = useState({});
  // Antal gånger man klickat "visa mer"
  const [extraPages, setExtraPages] = useState(0);
  const [sortKey, setSortKey] = useState(DEFAULT_SORT.key);
  const [sortAscending, setSortAscending] = useState(DEFAULT_SORT.ascending);
  // Sökning på namn bland ledamöterna och ersättarna
  const [memberQuery, setMemberQuery] = useState("");

  // Utan parti i adressen (t.ex. via "Parti" i menyn) visas alltid alla partier
  const selectedParty =
    NAV_PARTIES.find(party => party.code === partyCode) || ALL_PARTIES;
  const showsAllParties = selectedParty === ALL_PARTIES;

  // Kom ihåg partiet till nästa gång
  useEffect(() => {
    if (selectedParty.code !== props.model.lastPartyCode) {
      props.model.setLastPartyCode(selectedParty.code);
    }
  }, [selectedParty.code]);

  // Börja om med få ledamöter när man byter parti. Partiordningen finns bara
  // för alla partier: byter man till ett parti går sorteringen tillbaka till standard.
  useEffect(() => {
    setExtraPages(0);
    if (!showsAllParties && sortKey === "party") {
      setSortKey(DEFAULT_SORT.key);
      setSortAscending(DEFAULT_SORT.ascending);
    }
  }, [selectedParty.code]);

  const sortOptions = SORT_OPTIONS.filter(option => showsAllParties || !option.allPartiesOnly);

  useEffect(() => {
    if (props.model.peopleArr.length === 0) {
      props.model.searchForPeople();
    }

    if (props.model.votesArr.length === 0) {
      props.model.searchForVoteList();
    }
  }, [props.model]);

  // Närvaron hämtas först när man sorterar på den
  const termRiksmoten = currentTermRiksmoten();
  useEffect(() => {
    if (sortKey === "attendance") props.model.lookUpAttendance(termRiksmoten);
  }, [sortKey, termRiksmoten.join(",")]);

  const attendance = props.model.memberAttendance;

  const allMembers = props.model.peopleArr || [];
  const allVotes = props.model.votesArr || [];
  const today = new Date().toISOString().slice(0, 10);
  const currentYear = Number(today.slice(0, 4));

  console.log("ANTAL RÖSTER I MODELLEN:", allVotes.length);

  // På sidan för alla partier visas partiledarna som vanliga kort
  function isPartyLeader(person) {
    return !showsAllParties && !isSubstitute(person) && getLeaderRole(person) !== null;
  }

  function isCurrent(uppdrag) {
    return (!uppdrag.tom || uppdrag.tom.slice(0, 10) >= today) &&
      (!uppdrag.from || uppdrag.from.slice(0, 10) <= today);
  }

  // Platsen i kammaren just nu: som ordinarie ledamot, annars som ersättare
  // (t.ex. "Statsrådsersättare" för ett statsråd som är ledigt), eller null
  function getChamberRole(person) {
    const roles = getAssignments(person)
      .filter(uppdrag => uppdrag.typ === "kammaruppdrag" && isCurrent(uppdrag))
      .map(uppdrag => uppdrag.roll_kod || "");
    if (roles.includes("Riksdagsledamot")) return "Riksdagsledamot";
    return roles.find(role => /ersättare/i.test(role)) || null;
  }

  // Ersättarna visas efter ledamöterna, nedtonade och märkta med sin roll
  function isSubstitute(person) {
    const role = getChamberRole(person);
    return role !== null && role !== "Riksdagsledamot";
  }

  // Sökningen jämför med för- och efternamn, utan hänsyn till stora/små bokstäver
  const query = memberQuery.trim().toLocaleLowerCase("sv");
  function matchesQuery(person) {
    if (!query) return true;
    const name = (person.tilltalsnamn + " " + person.efternamn).toLocaleLowerCase("sv");
    return name.includes(query);
  }

  // Partiets plats i riksdagens ordning (V först, SD sist). Partilösa hamnar sist.
  function getPartyIndex(person) {
    const index = parties.findIndex(party => party.code === person.parti);
    return index === -1 ? parties.length : index;
  }

  function getAge(person) {
    const born = Number(person.fodd_ar);
    return born ? currentYear - born : null;
  }

  // Andel av mandatperiodens voteringar där ledamoten röstat (Ja, Nej eller Avstår)
  function getAttendance(person) {
    const stats = attendance.status === "done" ? attendance.byId[person.intressent_id] : null;
    return stats && stats.total > 0 ? stats.present / stats.total : null;
  }

  function compareNamesCB(a, b) {
    return (a.efternamn || "").localeCompare(b.efternamn || "", "sv") ||
      (a.tilltalsnamn || "").localeCompare(b.tilltalsnamn || "", "sv");
  }

  // Värde att sortera på. Saknas värdet hamnar ledamoten sist oavsett riktning.
  function getSortValue(person) {
    if (sortKey === "age") return getAge(person);
    if (sortKey === "attendance") return getAttendance(person);
    if (sortKey === "party") return getPartyIndex(person);
    return null;
  }

  function compareMembersCB(a, b) {
    const direction = sortAscending ? 1 : -1;
    if (sortKey === "name") return direction * compareNamesCB(a, b);

    const valueA = getSortValue(a);
    const valueB = getSortValue(b);
    if (valueA === null && valueB !== null) return 1;
    if (valueA !== null && valueB === null) return -1;
    if (valueA !== valueB) return direction * (valueA - valueB);
    return compareNamesCB(a, b);
  }

  // Extra rad under namnet på korten, beroende på sorteringen
  function getMemberDetail(person) {
    if (sortKey === "age") {
      const age = getAge(person);
      return age === null ? "Ålder okänd" : age + " år";
    }
    if (sortKey === "attendance") {
      if (attendance.status === "loading" || attendance.status === "") return "Närvaro …";
      if (attendance.status === "error") return "Närvaro saknas";
      const share = getAttendance(person);
      // Utan röstdata (t.ex. lediga statsråd) skrivs ingenting
      return share === null ? null : "Närvaro " + Math.round(share * 100) + " %";
    }
    return null;
  }

  // Alla som sitter i kammaren för partiet: ledamöterna och sedan ersättarna
  const seatedMembers = allMembers.filter(person =>
    (showsAllParties || person.parti === selectedParty.code) &&
    getChamberRole(person) !== null
  );
  const memberCount = seatedMembers.filter(person => !isSubstitute(person)).length;
  const substituteCount = seatedMembers.length - memberCount;

  // Partiledarna först, ersättarna sist, oavsett sortering
  function groupOrder(person) {
    if (isPartyLeader(person)) return 0;
    return isSubstitute(person) ? 2 : 1;
  }

  const partyMembers = seatedMembers
    .filter(matchesQuery)
    .sort((a, b) => (groupOrder(a) - groupOrder(b)) || compareMembersCB(a, b));

  // Samla de fyra senaste unika voteringarna
  const latestVotings = useMemo(() => {
    return [
      ...new Map(
        allVotes.map(vote => [
          vote.votering_id,
          {
            votering_id: vote.votering_id,
            systemdatum: vote.systemdatum,
            beteckning: vote.beteckning,
            punkt: vote.punkt,
            dok_id: vote.dok_id,
            hangar_id: vote.hangar_id,
            rm: vote.rm
          }
        ])
      ).values()
    ]
      .sort((a, b) =>
        new Date(b.systemdatum) - new Date(a.systemdatum)
      )
      .slice(0, 4)
      .map(voting => {
        const partyVotes = allVotes.filter(
          vote =>
            vote.votering_id === voting.votering_id &&
            (showsAllParties || vote.parti === selectedParty.code)
        );

        const counts = {
          Ja: 0,
          Nej: 0,
          "Avstår": 0,
          "Frånvarande": 0
        };

        partyVotes.forEach(vote => {
          if (Object.hasOwn(counts, vote.rost)) {
            counts[vote.rost]++;
          }
        });

        return {
          ...voting,
          // Samma rubrik som i listorna på kontosidan, t.ex. "Förbättrat stöd i skolan"
          title: getVotingTitle(voting),
          counts,
          total: partyVotes.length
        };
      });
  }, [allVotes, selectedParty.code, props.model.votingDocsArr]);

  // Rubriken från voteringsdokumentet (undertiteln), hittat på riksmöte, beteckning och
  // förslagspunkt. null om dokumentet inte finns bland de hämtade.
  function getVotingTitle(voting) {
    const doc = props.model.votingDocsArr.find(d =>
      d.rm === voting.rm &&
      d.beteckning === voting.beteckning &&
      (Number(d.tempbeteckning) || 0) === (Number(voting.punkt) || 0)
    );
    if (!doc) return null;
    return doc.undertitel || (doc.titel || "").replace(/^Omröstning:\s*/, "") || null;
  }

  console.log("SENASTE VOTERINGAR:", latestVotings);

  // Hämta dokumentrubriker från API:et
  useEffect(() => {
    let cancelled = false;

    console.log("DOKUMENT-EFFECT KÖRS!");
    console.log("SENASTE VOTERINGAR I EFFECT:", latestVotings);

    async function loadDocumentTitles() {
      console.log("LOAD DOCUMENT TITLES KÖRS!");

      const documentIds = [
        ...new Set(
          latestVotings
            // Rubriken hämtas bara från dokumentet när den inte redan finns
            .filter(voting => !voting.title)
            .map(voting => voting.dok_id)
            .filter(Boolean)
        )
      ];

      console.log("DOKUMENT-ID:N FRÅN VOTERINGAR:", documentIds);

      const results = await Promise.all(
        documentIds.map(async id => {
          try {
            console.log("HÄMTAR DOKUMENT:", id);

            const response = await searchDocument(id);

            console.log("API-SVAR FÖR DOKUMENT:", id, response);

            const html = response?.dokumentstatus?.dokument?.html;

            console.log("DOKUMENT-HTML:", id, html);

            if (!html) {
              console.warn("INGEN HTML HITTADES FÖR:", id);
              return [id, null];
            }

            // Undersök rubrik-kandidater för dokumentet HE01JuU9
            if (id === "HE01JuU9") {
              const doc = new DOMParser().parseFromString(
                html,
                "text/html"
              );

              const candidates = [
                ...doc.querySelectorAll("h1, h2, h3, h4, p, title")
              ]
                .map(element => ({
                  tag: element.tagName,
                  className: element.className,
                  text: element.textContent.trim()
                }))
                .filter(element => element.text.length > 0)
                .slice(0, 40);

              console.log(
                "RUBRIK-KANDIDATER:",
                JSON.stringify(candidates, null, 2)
              );
            }

            const document = parseHtmlToJson(html);

            console.log("PARSAT DOKUMENT:", id, document);

            return [id, document?.rubrik || null];

          } catch (error) {
            console.error("FEL VID DOKUMENTHÄMTNING:", id, error);
            return [id, null];
          }
        })
      );

      console.log("HÄMTADE DOKUMENTRUBRIKER:", results);

      if (!cancelled) {
        setDocumentTitles(Object.fromEntries(results));
      }
    }

    if (latestVotings.length > 0) {
      loadDocumentTitles();
    } else {
      console.log("INGA VOTERINGAR ATT HÄMTA DOKUMENT FÖR ÄNNU.");
    }

    return () => {
      cancelled = true;
    };
  }, [latestVotings]);

  const votingsWithTitles = latestVotings.map(voting => ({
    ...voting,
    rubrik: voting.title || documentTitles[voting.dok_id] || null
  }));

  // Partiledare, eller båda språkrören för MP, visas som stora kort först
  const leaders = partyMembers
    .filter(isPartyLeader)
    .map(person => ({ person, role: getLeaderRole(person) }));
  const otherMembers = partyMembers.filter(person => !isPartyLeader(person));
  // Vid sökning visas alla träffar direkt
  const visibleMembers = query
    ? otherMembers.length
    : initialMemberCount(leaders.length) + extraPages * MEMBERS_PER_PAGE;

  // Ersättarna ligger sist i listan, så de syns först när alla ledamöter visas
  // (eller vid sökning) och står då under en egen rubrik
  const visibleList = otherMembers.slice(0, visibleMembers);

  function onChoosePartyACB(code) {
    navigate(`/party/${code}`);
  }

  // Öppnar ledamotens ruta mitt på skärmen, samma overlay som i röstkartan
  // (?rep=<id> i adressen, som visas av RepPresenter i app.jsx)
  function onChooseMemberACB(id) {
    navigate({ search: `?rep=${encodeURIComponent(id)}` });
  }

  // Klick på en votering: gå till startsidan och visa den i röstkartan, filtrerad på partiet
  function onChooseVotingACB(voting) {
    props.model.showVotingOnMap(voting.rm, voting.beteckning, voting.punkt, showsAllParties ? null : selectedParty.code);
    // fromParty: startsidan visar då en tillbakaknapp till det här partiet
    navigate("/", { state: { fromParty: selectedParty.code } });
    window.scrollTo(0, 0);
  }

  function onSortACB(key) {
    const option = SORT_OPTIONS.find(option => option.key === key);
    if (!option) return;
    setSortKey(option.key);
    setSortAscending(option.ascending);
  }

  function onToggleSortDirectionACB() {
    setSortAscending(!sortAscending);
  }

  function onMemberQueryACB(text) {
    setMemberQuery(text);
  }

  function onShowMoreACB() {
    setExtraPages(Math.ceil(otherMembers.length / MEMBERS_PER_PAGE));
  }

  function onShowLessACB() {
    setExtraPages(pages => 0);
  }

  return (
    <PartyView
      parties={NAV_PARTIES}
      selectedParty={selectedParty}
      showsAllParties={showsAllParties}
      sortOptions={sortOptions}
      memberQuery={memberQuery}
      onMemberQueryACB={onMemberQueryACB}
      isSubstitute={isSubstitute}
      getChamberRole={getChamberRole}
      sortKey={sortKey}
      sortAscending={sortAscending}
      onToggleSortDirectionACB={onToggleSortDirectionACB}
      onSortACB={onSortACB}
      getMemberDetail={getMemberDetail}
      leaders={leaders}
      members={visibleList.filter(person => !isSubstitute(person))}
      substitutes={visibleList.filter(isSubstitute)}
      memberCount={memberCount}
      substituteCount={substituteCount}
      membersLoaded={seatedMembers.length > 0}
      matchCount={query ? partyMembers.length : null}
      hasMoreMembers={otherMembers.length > visibleMembers}
      latestVotings={votingsWithTitles}
      onChoosePartyACB={onChoosePartyACB}
      onChooseMemberACB={onChooseMemberACB}
      onChooseVotingACB={onChooseVotingACB}
      onShowMoreACB={onShowMoreACB}
      minPagesShown={extraPages === 0 || Boolean(query)}
      onShowLessACB={onShowLessACB}
    />
  );
});

export { PartyPresenter };
