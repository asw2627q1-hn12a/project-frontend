import { useState } from 'react'
import SubmissionRow from './SubmissionRow.jsx'
import VoteButton from './VoteButton.jsx'
import FavoriteButton from './FavoriteButton.jsx'

export default function VotableSubmissionRow({ submission, ...props }) {
  // L'estat del vot es copia de les props només en muntar el component.
  const [voteState, setVoteState] = useState({ voted: submission.voted, points: submission.points })
  const currentSubmission = { ...submission, ...voteState }

  return (
    <VoteButton
      resourceType="submission"
      resourceId={submission.id}
      voted={voteState.voted}
      points={voteState.points}
      author={submission.author}
      onVoteStateChange={setVoteState}
      renderControls={({ vote, unvote }) => (
        <SubmissionRow
          submission={currentSubmission}
          {...props}
          favorite={props.favorite ?? <FavoriteButton submission={submission} />}
          vote={vote}
          unvote={unvote}
        />
      )}
    />
  )
}
