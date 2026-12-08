
import { observer } from "mobx-react-lite";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import { PartyView } from "../views/partyView.jsx";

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
  const { partyCode } = useParams();
  const navigate = useNavigate();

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

  // Kontrollera om personen är aktiv partiledare
  function isPartyLeader(person) {
    return person.personuppdrag?.uppdrag?.some(uppdrag =>
      uppdrag.typ === "partiuppdrag" &&
      uppdrag.roll_kod === "Partiledare" &&
      (!uppdrag.tom || uppdrag.tom.slice(0, 10) >= today) &&
      (!uppdrag.from || uppdrag.from.slice(0, 10) <= today)
    );
  }

  // Hämta partiets nuvarande riksdagsledamöter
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
      // Partiledaren först
      if (isPartyLeader(a) && !isPartyLeader(b)) return -1;
      if (!isPartyLeader(a) && isPartyLeader(b)) return 1;

      return (a.efternamn || "").localeCompare(
        b.efternamn || "",
        "sv"
      );
    });

  // Hämta partiets tre senaste voteringar
  const latestVotings = [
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

  function onChoosePartyACB(code) {
    navigate(`/party/${code}`);
  }

  return (
    <PartyView
      parties={parties}
      selectedParty={selectedParty}
      partyMembers={partyMembers}
      latestVotings={latestVotings}
      onChoosePartyACB={onChoosePartyACB}
    />
  );
});

export { PartyPresenter };
