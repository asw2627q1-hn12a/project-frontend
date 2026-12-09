import { useId, useState } from 'react'
import { createComment, updateComment } from '../api/comments.js'
import { commentErrorMessage } from './commentErrors.js'
import './CommentForm.css'

/*
 * Formulari per crear un comentari arrel, una resposta (amb parentId) o editar un comentari propi
 * (amb comment).
 * Ús: <CommentForm submissionId={7} onCreated={(comment) => ...} />
 *     <CommentForm submissionId={7} parentId={5} autoFocus onCreated={...} onCancel={...} />
 *     <CommentForm comment={c} autoFocus onUpdated={(comment) => ...} onCancel={...} />
 * Crear fa POST /api/submissions/{id}/comments i editar PUT /api/comments/{id}. onCreated i
 * onUpdated reben el comentari que retorna l'API (esquema CommentTree) perquè el pare actualitzi l'arbre.
 * onPendingChange (opcional) rep true quan comença la petició i false quan acaba.
 * Un text buit o només amb espais no s'envia.
 */
export default function CommentForm({
  submissionId,
  parentId = null,
  comment,
  autoFocus = false,
  onCreated,
  onUpdated,
  onCancel,
  onPendingChange,
}) {
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const errorId = useId()
  const isEdit = comment !== undefined
  const isReply = parentId !== null
  const label = isEdit ? 'Edit comment' : isReply ? 'Reply' : 'Comment'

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
    onPendingChange?.(true)

    try {
      if (isEdit) {
        onUpdated?.(await updateComment(comment.id, body))
      } else {
        const created = await createComment(submissionId, { body, parentId })
        form.reset()
        onCreated?.(created)
      }
    } catch (requestError) {
      setError(commentErrorMessage(requestError, { action: isEdit ? 'edit' : isReply ? 'reply' : 'comment' }))
    } finally {
      setIsSubmitting(false)
      onPendingChange?.(false)
    }
  }

  return (
    <form className="comment-form" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
      <fieldset className="comment-form-fields" disabled={isSubmitting}>
        <textarea
          name="body"
          rows={isEdit || isReply ? 3 : 4}
          aria-label={label}
          defaultValue={isEdit ? comment.body : undefined}
          autoFocus={autoFocus}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />

        <div className="comment-form-buttons">
          <button type="submit" className="comment-form-submit">
            {isSubmitting
              ? (isEdit ? 'Saving…' : 'Sending…')
              : (isEdit ? 'Save' : isReply ? 'Reply' : 'Add comment')}
          </button>
          {onCancel && <button type="button" className="comment-form-cancel" onClick={onCancel}>Cancel</button>}
        </div>
      </fieldset>

      {error && <p className="comment-form-error" id={errorId} role="alert">{error}</p>}
    </form>
  )
}
