
export function UserLikeView(props){
  
  return (
    <div> 
      <button onClick={onLikeButtonClickACB}>
        like
      </button>
    </div>
  );

  function onLikeButtonClickACB(){
    props.onLikeClickACB();
  }

}
