import { useState } from 'react'
import { useCurrentUser } from '../hooks/useCurrentUser.js'
import CommentDeleteConfirm from './CommentDeleteConfirm.jsx'
import CommentForm from './CommentForm.jsx'
import CommentTree from './CommentTree.jsx'
import './CommentForm.css'

/*
 * Arbre de comentaris amb les accions de cada comentari a la línia de detalls:
 *  - reply (#111): obre el formulari de resposta just sota el comentari.
 *  - edit i delete (#112), només als comentaris de l'usuari del selector: edit mostra el formulari
 *    d'edició en lloc del text, i delete demana confirmació sota el comentari.
 * Només hi ha una acció oberta alhora. Els comentaris eliminats no mostren accions, perquè
 * CommentItem no les hi mostra.
 * Ús: <CommentThread submissionId={7} comments={comments} onCommentCreated={...}
 *       onCommentUpdated={...} onCommentDeleted={...} />
 * El pare guarda els comentaris i els actualitza amb els callbacks (p. ex. amb addComment,
 * replaceComment i removeComment de utils/commentTree.js), sense tornar a carregar la pàgina.
 */
export default function CommentThread({ submissionId, comments, onCommentCreated, onCommentUpdated, onCommentDeleted }) {
  const { currentUser } = useCurrentUser()
  const [open, setOpen] = useState(null)
  const isOpen = (comment, action) => open?.id === comment.id && open.action === action
  const close = () => setOpen(null)

  function actionButton(comment, action, label) {
    return (
      <button
        key={action}
        type="button"
        className="comment-action"
        aria-expanded={isOpen(comment, action)}
        onClick={() => setOpen(isOpen(comment, action) ? null : { id: comment.id, action })}
      >
        {label}
      </button>
    )
  }

  return (
    <CommentTree
      comments={comments}
      renderActions={(comment) => [
        actionButton(comment, 'reply', 'reply'),
        ...(comment.author?.id === currentUser.id
          ? [actionButton(comment, 'edit', 'edit'), actionButton(comment, 'delete', 'delete')]
          : []),
      ]}
      renderContent={(comment) => isOpen(comment, 'edit') && (
        <CommentForm
          comment={comment}
          autoFocus
          onCancel={close}
          onUpdated={(updated) => {
            close()
            onCommentUpdated?.(updated)
          }}
        />
      )}
      renderAfter={(comment) => {
        if (isOpen(comment, 'reply')) {
          return (
            <div className="comment-after">
              <CommentForm
                submissionId={submissionId}
                parentId={comment.id}
                autoFocus
                onCancel={close}
                onCreated={(reply) => {
                  close()
                  onCommentCreated?.(reply)
                }}
              />
            </div>
          )
        }
        if (isOpen(comment, 'delete')) {
          return (
            <div className="comment-after">
              <CommentDeleteConfirm
                commentId={comment.id}
                onCancel={close}
                onDeleted={(id) => {
                  close()
                  onCommentDeleted?.(id)
                }}
              />
            </div>
          )
        }
        return null
      }}
    />
  )
}
