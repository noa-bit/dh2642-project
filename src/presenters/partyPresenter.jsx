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

  useEffect(() => {
    if (props.model.peopleArr.length === 0) {
      props.model.searchForPeople();
    }
  }, [props.model]);

  const selectedParty =
    parties.find(party => party.code === partyCode) || parties[0];

  const allMembers = props.model.peopleArr || [];

  console.log(
    "Personernas status:",
    [...new Set(allMembers.map(person => person.status))]
  );

  const partyMembers = allMembers.filter(person => {
    const hasCurrentChamberAssignment =
      person.personuppdrag?.uppdrag?.some(uppdrag =>
        uppdrag.typ === "kammaruppdrag" &&
        uppdrag.roll_kod === "Riksdagsledamot" &&
        uppdrag.tom >= "2026-12-03"
      );
    return (
      person.parti === selectedParty.code &&
      hasCurrentChamberAssignment
    );
  });

  console.log("Valt parti:", selectedParty);
  console.log("Antal personer:", allMembers.length);
  console.log("Första personen:", allMembers[0]);
  console.log(
    "Alla partikoder:",
    [...new Set(allMembers.map(person => person.parti))]
  );
  console.log("Antal i partiet:", partyMembers.length);

  function onChoosePartyACB(code) {
    navigate(`/party/${code}`);
  }

  return (
    <PartyView
      parties={parties}
      selectedParty={selectedParty}
      partyMembers={partyMembers}
      onChoosePartyACB={onChoosePartyACB}
    />
  );
});

export { PartyPresenter };
