export function UserLikeView(props) {
  return (
    <div>
      <button onClick={props.onLikeClickACB} disabled={props.likeButtonsDisabled}>
        {props.userHasLiked ? "Remove like" : "Like"} ({props.likesCount})
      </button>

      <button onClick={props.onDislikeClickACB} disabled={props.likeButtonsDisabled}>
        {props.userHasDisliked ? "Remove dislike" : "Dislike"} ({props.dislikesCount})
      </button>
    </div>
  );
}
