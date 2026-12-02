export function MemberVoteView(props){
  if (!props.member) {
    return null;
  }

  return (
    <div>
      Ledamot {props.member.namn}, på bänk {props.member.bank}, röstade: {props.member.rost}
    </div>
  );
}
