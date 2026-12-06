import { useState } from 'react'
import { getVoteState, unvoteComment, unvoteSubmission, voteComment, voteSubmission } from '../api/votes.js'
import { useCurrentUser } from '../hooks/useCurrentUser.js'
import { describeInteractionError } from '../utils/interactionError.js'
import './VoteButton.css'

// eslint-disable-next-line react-refresh/only-export-components -- Export necessari per provar el manejador del clic.
export async function handleVoteClick({ resourceType, resourceId, voted, points, onVoteStateChange, setPending, setError }) {
  setPending(true)
  setError('')
  try {
    if (voted) {
      const unvote = resourceType === 'submission' ? unvoteSubmission : unvoteComment
      await unvote(resourceId)
      onVoteStateChange?.({ voted: false, points: points - 1 })
    } else {
      const vote = resourceType === 'submission' ? voteSubmission : voteComment
      const result = await vote(resourceId)
      onVoteStateChange?.({ voted: true, points: result.points })
    }
  } catch (error) {
    const result = describeInteractionError(error, { action: voted ? 'unvote' : 'vote', resourceType })
    if (typeof result.voted === 'boolean') {
      try {
        onVoteStateChange?.(await getVoteState(resourceType, resourceId))
      } catch {
        setError('Could not complete the action. Try again.')
      }
    } else {
      setError(result.message)
    }
  } finally {
    setPending(false)
  }
}

export default function VoteButton({ resourceType, resourceId, voted, points, author, onVoteStateChange }) {
  const { currentUser } = useCurrentUser()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  if (author?.id === currentUser.id) return null

  async function toggleVote() {
    if (pending) return
    await handleVoteClick({ resourceType, resourceId, voted, points, onVoteStateChange, setPending, setError })
  }

  return (
    <span className="vote-control">
      <button
        className={`vote-button${voted ? ' is-voted' : ''}`}
        type="button"
        aria-label={voted ? 'Remove vote' : 'Vote'}
        aria-pressed={voted}
        disabled={pending}
        onClick={toggleVote}
      >
        ▲
      </button>
      {error && <span className="vote-error" role="alert">{error}</span>}
    </span>
  )
}
