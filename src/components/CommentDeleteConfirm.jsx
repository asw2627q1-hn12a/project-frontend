import { useId, useState } from 'react'
import { deleteComment } from '../api/comments.js'
import { commentErrorMessage } from './commentErrors.js'
import './CommentForm.css'

/*
 * Confirmació per esborrar un comentari propi (DELETE /api/comments/{id}).
 * Ús: <CommentDeleteConfirm commentId={5} onDeleted={(id) => ...} onCancel={...} />
 * onPendingChange (opcional) rep true quan comença la petició i false quan acaba.
 * El focus va a "Cancel" perquè prémer Enter per error no esborri el comentari.
 * Si l'API falla, mostra el missatge i deixa tornar-ho a provar.
 */
export default function CommentDeleteConfirm({ commentId, onDeleted, onCancel, onPendingChange }) {
  const [error, setError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const questionId = useId()

  async function handleDelete() {
    if (isDeleting) return

    setError('')
    setIsDeleting(true)
    onPendingChange?.(true)

    try {
      await deleteComment(commentId)
      onDeleted?.(commentId)
    } catch (requestError) {
      setError(commentErrorMessage(requestError, { resource: 'comment' }))
      setIsDeleting(false)
    } finally {
      onPendingChange?.(false)
    }
  }

  return (
    <div className="comment-confirm" role="group" aria-labelledby={questionId}>
      <p className="comment-confirm-question" id={questionId}>Delete this comment? This cannot be undone.</p>
      <div className="comment-form-buttons">
        <button type="button" className="comment-confirm-delete" onClick={handleDelete} disabled={isDeleting}>
          {isDeleting ? 'Deleting…' : 'Delete'}
        </button>
        <button type="button" className="comment-form-cancel" onClick={onCancel} disabled={isDeleting} autoFocus>
          Cancel
        </button>
      </div>
      {error && <p className="comment-form-error" role="alert">{error}</p>}
    </div>
  )
}
