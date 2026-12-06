import { useState } from 'react'
import SubmissionRow from './SubmissionRow.jsx'
import VoteButton from './VoteButton.jsx'

export default function VotableSubmissionRow({ submission, ...props }) {
  const [voteState, setVoteState] = useState({ voted: submission.voted, points: submission.points })
  const currentSubmission = { ...submission, ...voteState }

  return (
    <SubmissionRow
      submission={currentSubmission}
      {...props}
      vote={<VoteButton
        resourceType="submission"
        resourceId={submission.id}
        voted={voteState.voted}
        points={voteState.points}
        author={submission.author}
        onVoteStateChange={setVoteState}
      />}
    />
  )
}
