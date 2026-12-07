import { useState } from 'react'
import { ApiError, del, get, post } from '../api/apiClient.js'
import { describeInteractionError } from '../utils/interactionError.js'
import './FavoriteButton.css'

// eslint-disable-next-line react-refresh/only-export-components -- El manejador es prova independentment de la vista.
export async function handleFavoriteClick({ id, resourceType = 'submission', favorited, setFavorited, setPending, setError }) {
  setPending(true)
  setError('')
  const path = `/api/${resourceType === 'comment' ? 'comments' : 'submissions'}/${encodeURIComponent(id)}`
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
    } else if (error instanceof ApiError && error.status === 403 && resourceType === 'comment' && !favorited) {
      setError('Deleted comments cannot be added to favorites.')
    } else {
      setError(describeInteractionError(error, { action: 'favorite', resourceType }).message)
    }
  } finally {
    setPending(false)
  }
}

export default function FavoriteButton({ submission, resource = submission, resourceType = 'submission', onFavoriteChange }) {
  const [favorited, setFavorited] = useState(Boolean(resource.favorited))
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  if (resource.deleted && !favorited) return null

  function updateFavorite(value) {
    setFavorited(value)
    onFavoriteChange?.(value)
  }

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
          if (!pending) handleFavoriteClick({ id: resource.id, resourceType, favorited, setFavorited: updateFavorite, setPending, setError })
        }}
      >
        {favorited ? '★' : '☆'}
      </button>
      {error && <span className="favorite-error" role="alert">{error}</span>}
    </span>
  )
}
