import { observer } from "mobx-react-lite";
import { LoadingView } from "../views/loadingView.jsx";

// Visar laddningssidan tills voteringarna har hämtats när appen startar,
// därefter sidan (props.children). Ligger inuti routern (se app.jsx), så att
// routern inte skapas om när laddningen är klar.
export const LoadingPresenter = observer(function LoadingPresenter(props){
  const loading = props.model.votingDocsArr.length === 0;

  if (loading) {
    return (
      <LoadingView
        error={Boolean(props.model.votingDocsPromiseState.error)}
        onRetryACB={retryACB}/>
    );
  }
  return props.children;

  function retryACB(){
    props.model.searchForVotingDocs();
  }
});
