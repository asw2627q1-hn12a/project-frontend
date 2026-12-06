import { useState } from 'react'
import CommentForm from './CommentForm.jsx'
import CommentTree from './CommentTree.jsx'
import './CommentForm.css'

/*
 * Arbre de comentaris amb l'enllaç "reply" a cada comentari, que obre el formulari de resposta
 * just sota el comentari. Només hi ha un formulari de resposta obert alhora.
 * Ús: <CommentThread submissionId={7} comments={comments} onCommentCreated={(comment) => ...} />
 * El pare guarda els comentaris i, amb onCommentCreated, hi afegeix la resposta creada
 * (p. ex. amb addComment de utils/commentTree.js), sense tornar a carregar la pàgina.
 * Els comentaris eliminats no mostren "reply", perquè CommentItem no hi mostra accions.
 */
export default function CommentThread({ submissionId, comments, onCommentCreated }) {
  const [replyingTo, setReplyingTo] = useState(null)

  return (
    <CommentTree
      comments={comments}
      renderActions={(comment) => [
        <button
          key="reply"
          type="button"
          className="comment-action"
          aria-expanded={replyingTo === comment.id}
          onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
        >
          reply
        </button>,
      ]}
      renderAfter={(comment) => replyingTo === comment.id && (
        <div className="comment-reply-form">
          <CommentForm
            submissionId={submissionId}
            parentId={comment.id}
            autoFocus
            onCancel={() => setReplyingTo(null)}
            onCreated={(reply) => {
              setReplyingTo(null)
              onCommentCreated?.(reply)
            }}
          />
        </div>
      )}
    />
  )
}
