import { useLayoutEffect, useRef, useState } from 'react'
import { getVoteState, unvoteComment, unvoteSubmission, voteComment, voteSubmission } from '../api/votes.js'
import { useCurrentUser } from '../hooks/useCurrentUser.js'
import { describeInteractionError } from '../utils/interactionError.js'
import './VoteButton.css'

// eslint-disable-next-line react-refresh/only-export-components -- Export necessari per provar el manejador del clic.
export async function handleVoteClick({ resourceType, resourceId, voted, points, onVoteStateChange, setPending, setError }) {
  const previous = { voted, points }
  const optimistic = { voted: !voted, points: points + (voted ? -1 : 1) }
  setPending(true)
  setError('')
  onVoteStateChange?.(optimistic)
  try {
    const vote = resourceType === 'submission' ? voteSubmission : voteComment
    const unvote = resourceType === 'submission' ? unvoteSubmission : unvoteComment
    const response = await (voted ? unvote : vote)(resourceId)
    if (Number.isFinite(response?.points)) {
      onVoteStateChange?.({ ...optimistic, points: response.points })
    }
  } catch (error) {
    const result = describeInteractionError(error, { action: voted ? 'unvote' : 'vote', resourceType })
    if (typeof result.voted === 'boolean') {
      try {
        onVoteStateChange?.(await getVoteState(resourceType, resourceId))
      } catch {
        onVoteStateChange?.(previous)
        setError('Could not complete the action. Try again.')
      }
    } else {
      onVoteStateChange?.(previous)
      setError(result.message)
    }
  } finally {
    setPending(false)
  }
}

export default function VoteButton({ resourceType, resourceId, voted, points, author, onVoteStateChange, renderControls }) {
  const { currentUser } = useCurrentUser()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const voteRef = useRef(null)
  const unvoteRef = useRef(null)
  const pendingRef = useRef(false)
  const moveFocus = useRef(false)

  // Després del canvi optimista o d'una reversió, enfoca el control visible.
  useLayoutEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    const control = voted ? unvoteRef.current : voteRef.current
    control?.focus({ preventScroll: true })
  })

  if (author?.id === currentUser.id) {
    return renderControls ? renderControls({ vote: null, unvote: null }) : null
  }

  function changeVoteState(state) {
    // Si l'usuari ha sortit del control mentre esperava, no li prenem el focus.
    moveFocus.current = document.activeElement === voteRef.current || document.activeElement === unvoteRef.current
    onVoteStateChange?.(state)
  }

  async function toggleVote() {
    if (pendingRef.current) return
    pendingRef.current = true
    try {
      await handleVoteClick({ resourceType, resourceId, voted, points, onVoteStateChange: changeVoteState, setPending, setError })
    } finally {
      pendingRef.current = false
    }
  }

  const vote = (
    <span className="vote-control">
      <button
        ref={voteRef}
        className={`vote-button${voted ? ' is-voted' : ''}`}
        type="button"
        aria-label="Vote"
        aria-pressed={voted}
        aria-hidden={voted || undefined}
        tabIndex={voted ? -1 : undefined}
        aria-disabled={pending || voted}
        onClick={toggleVote}
      >
        ▲
      </button>
      {error && <span className="vote-error" role="alert">{error}</span>}
    </span>
  )
  const unvote = voted ? (
    <button ref={unvoteRef} className="unvote-button" type="button" aria-disabled={pending} onClick={toggleVote}>
      unvote
    </button>
  ) : null

  return renderControls ? renderControls({ vote, unvote }) : <>{vote}{unvote}</>
}
