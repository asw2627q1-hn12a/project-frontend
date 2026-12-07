import { useState } from 'react'
import { ApiError, del, get, post } from '../api/apiClient.js'
import { describeInteractionError } from '../utils/interactionError.js'
import './FavoriteButton.css'

// eslint-disable-next-line react-refresh/only-export-components -- El manejador es prova independentment de la vista.
export async function handleFavoriteClick({ id, favorited, setFavorited, setPending, setError }) {
  setPending(true)
  setError('')
  const path = `/api/submissions/${encodeURIComponent(id)}`
  try {
    if (favorited) await del(`${path}/favorite`)
    else await post(`${path}/favorite`)
    setFavorited(!favorited)
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      try {
        const submission = await get(path)
        setFavorited(submission.favorited)
      } catch {
        setError('Could not complete the action. Try again.')
      }
    } else {
      setError(describeInteractionError(error).message)
    }
  } finally {
    setPending(false)
  }
}

export default function FavoriteButton({ submission }) {
  const [favorited, setFavorited] = useState(Boolean(submission.favorited))
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  return (
    <span className="favorite-control">
      <button
        className="favorite-button"
        type="button"
        aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
        aria-pressed={favorited}
        title={favorited ? 'Remove from favorites' : 'Add to favorites'}
        disabled={pending}
        onClick={() => {
          if (!pending) handleFavoriteClick({ id: submission.id, favorited, setFavorited, setPending, setError })
        }}
      >
        {favorited ? '★' : '☆'}
      </button>
      {error && <span className="favorite-error" role="alert">{error}</span>}
    </span>
  )
}
