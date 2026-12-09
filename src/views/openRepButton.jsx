
import { useNavigate } from "react-router-dom";

function OpenRepButton(props) {
  const navigate = useNavigate();

  function openRep() {
    console.log("ID som skickas:", props.personId);
    navigate({ search: `?rep=${encodeURIComponent(props.personId)}` });
  }

  return (
    <button onClick={openRep}>
      Visa politiker
    </button>
  );
}

export { OpenRepButton };
