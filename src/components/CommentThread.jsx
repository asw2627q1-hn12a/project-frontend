import { useState } from 'react'
import { useCurrentUser } from '../hooks/useCurrentUser.js'
import { closeAction } from './commentActions.js'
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
 * Mentre una petició (desar, respondre o esborrar) espera la resposta, les accions es desactiven:
 * així no es pot obrir una altra acció que la resposta tancaria, ni perdre l'error o l'esborrany
 * de la petició pendent. En acabar, la petició només tanca l'acció que l'ha iniciat.
 * Ús: <CommentThread submissionId={7} comments={comments} onCommentCreated={...}
 *       onCommentUpdated={...} onCommentDeleted={...} />
 * El pare guarda els comentaris i els actualitza amb els callbacks (p. ex. amb addComment,
 * replaceComment i removeComment de utils/commentTree.js), sense tornar a carregar la pàgina.
 */
export default function CommentThread({ submissionId, comments, onCommentCreated, onCommentUpdated, onCommentDeleted }) {
  const { currentUser } = useCurrentUser()
  const [open, setOpen] = useState(null)
  const [pending, setPending] = useState(false)
  const isOpen = (comment, action) => open?.id === comment.id && open.action === action
  // Tanca l'acció només si encara és l'oberta, per no tancar-ne una altra que s'hagi obert després.
  const close = (comment, action) => setOpen((current) => closeAction(current, comment.id, action))

  function actionButton(comment, action, label) {
    return (
      <button
        key={action}
        type="button"
        className="comment-action"
        aria-expanded={isOpen(comment, action)}
        disabled={pending}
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
          onCancel={() => close(comment, 'edit')}
          onPendingChange={setPending}
          onUpdated={(updated) => {
            close(comment, 'edit')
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
                onCancel={() => close(comment, 'reply')}
                onPendingChange={setPending}
                onCreated={(reply) => {
                  close(comment, 'reply')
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
                onCancel={() => close(comment, 'delete')}
                onPendingChange={setPending}
                onDeleted={(id) => {
                  close(comment, 'delete')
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
