import { useId, useState } from 'react'
import { createComment } from '../api/comments.js'
import { commentErrorMessage } from './commentErrors.js'
import './CommentForm.css'

/*
 * Formulari per crear un comentari arrel o, amb parentId, una resposta (POST /api/submissions/{id}/comments).
 * Ús: <CommentForm submissionId={7} onCreated={(comment) => ...} />
 *     <CommentForm submissionId={7} parentId={5} autoFocus onCreated={...} onCancel={...} />
 * onCreated rep el comentari creat (esquema CommentTree) perquè el pare l'afegeixi a l'arbre.
 * Un text buit o només amb espais no s'envia.
 */
export default function CommentForm({ submissionId, parentId = null, autoFocus = false, onCreated, onCancel }) {
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const errorId = useId()
  const isReply = parentId !== null

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const form = event.currentTarget
    const body = new FormData(form).get('body').trim()

    if (!body) {
      setError(isReply ? 'Enter a reply.' : 'Enter a comment.')
      form.elements.namedItem('body').focus()
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      const comment = await createComment(submissionId, { body, parentId })
      form.reset()
      onCreated?.(comment)
    } catch (requestError) {
      setError(commentErrorMessage(requestError, { isReply }))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="comment-form" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
      <fieldset className="comment-form-fields" disabled={isSubmitting}>
        <textarea
          name="body"
          rows={isReply ? 3 : 4}
          aria-label={isReply ? 'Reply' : 'Comment'}
          autoFocus={autoFocus}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />

        <div className="comment-form-buttons">
          <button type="submit" className="comment-form-submit">
            {isSubmitting ? 'Sending…' : isReply ? 'Reply' : 'Add comment'}
          </button>
          {onCancel && <button type="button" className="comment-form-cancel" onClick={onCancel}>Cancel</button>}
        </div>
      </fieldset>

      {error && <p className="comment-form-error" id={errorId} role="alert">{error}</p>}
    </form>
  )
}
