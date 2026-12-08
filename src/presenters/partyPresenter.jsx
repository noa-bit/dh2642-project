
import { observer } from "mobx-react-lite";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { PartyView } from "../views/partyView.jsx";
import { searchDocument } from "../products/govSource.js";
import { parseHtmlToJson } from "../products/utilities.js";

const parties = [
  { code: "S", name: "Socialdemokraterna" },
  { code: "M", name: "Moderaterna" },
  { code: "SD", name: "Sverigedemokraterna" },
  { code: "C", name: "Centerpartiet" },
  { code: "V", name: "Vänsterpartiet" },
  { code: "KD", name: "Kristdemokraterna" },
  { code: "L", name: "Liberalerna" },
  { code: "MP", name: "Miljöpartiet" }
];

const PartyPresenter = observer(function PartyPresenter(props) {
  console.log("PARTYPRESENTER KÖRS!");

  const { partyCode } = useParams();
  const navigate = useNavigate();

  const [documentTitles, setDocumentTitles] = useState({});

  const selectedParty =
    parties.find(party => party.code === partyCode) || parties[0];

  useEffect(() => {
    if (props.model.peopleArr.length === 0) {
      props.model.searchForPeople();
    }

    if (props.model.votesArr.length === 0) {
      props.model.searchForVoteList();
    }
  }, [props.model]);

  const allMembers = props.model.peopleArr || [];
  const allVotes = props.model.votesArr || [];
  const today = new Date().toISOString().slice(0, 10);

  console.log("ANTAL RÖSTER I MODELLEN:", allVotes.length);

  function isPartyLeader(person) {
    return person.personuppdrag?.uppdrag?.some(uppdrag =>
      uppdrag.typ === "partiuppdrag" &&
      uppdrag.roll_kod === "Partiledare" &&
      (!uppdrag.tom || uppdrag.tom.slice(0, 10) >= today) &&
      (!uppdrag.from || uppdrag.from.slice(0, 10) <= today)
    );
  }

  const partyMembers = allMembers
    .filter(person => {
      const hasCurrentChamberAssignment =
        person.personuppdrag?.uppdrag?.some(uppdrag =>
          uppdrag.typ === "kammaruppdrag" &&
          uppdrag.roll_kod === "Riksdagsledamot" &&
          (!uppdrag.tom || uppdrag.tom.slice(0, 10) >= today)
        );

      return (
        person.parti === selectedParty.code &&
        hasCurrentChamberAssignment
      );
    })
    .sort((a, b) => {
      if (isPartyLeader(a) && !isPartyLeader(b)) return -1;
      if (!isPartyLeader(a) && isPartyLeader(b)) return 1;

      return (a.efternamn || "").localeCompare(
        b.efternamn || "",
        "sv"
      );
    });

  // Samla de tre senaste unika voteringarna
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
      .slice(0, 3)
      .map(voting => {
        const partyVotes = allVotes.filter(
          vote =>
            vote.votering_id === voting.votering_id &&
            vote.parti === selectedParty.code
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
          counts,
          total: partyVotes.length
        };
      });
  }, [allVotes, selectedParty.code]);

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
    rubrik: documentTitles[voting.dok_id] || null
  }));

  function onChoosePartyACB(code) {
    navigate(`/party/${code}`);
  }

  return (
    <PartyView
      parties={parties}
      selectedParty={selectedParty}
      partyMembers={partyMembers}
      latestVotings={votingsWithTitles}
      onChoosePartyACB={onChoosePartyACB}
    />
  );
});

export { PartyPresenter };
