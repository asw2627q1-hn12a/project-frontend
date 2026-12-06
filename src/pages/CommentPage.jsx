import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { isNotFound } from '../api/apiClient.js'
import CommentThread from '../components/CommentThread.jsx'
import PageLayout from '../components/PageLayout.jsx'
import RequestState from '../components/RequestState.jsx'
import { useApiData } from '../hooks/useApiData.js'
import { addComment, removeComment, replaceComment } from '../utils/commentTree.js'
import { parseId } from '../utils/routeParams.js'
import NotFoundPage from './NotFoundPage.jsx'
import './CommentPage.css'

/*
 * Detall d'un comentari: /comments/:id → GET /api/comments/{id}.
 * Mostra el comentari i el seu subarbre de respostes (esquema CommentTree), amb enllaços a la
 * submission i, si és una resposta, al comentari pare, "reply" a cada comentari i "edit" i
 * "delete" als propis.
 * Mostra "Loading…" mentre carrega i el 404 si l'id no és vàlid o el comentari no existeix.
 * Un comentari eliminat no és un 404: l'API el retorna amb deleted true i sense body ni author,
 * i CommentTree el mostra com a "[deleted]" amb les seves respostes.
 */
export default function CommentPage() {
  const id = parseId(useParams().id)
  const { data: comment, loading, error, reload } = useApiData(id ? `/api/comments/${id}` : null)

  if (!id || isNotFound(error)) {
    return <NotFoundPage title="Comment not found" description="This comment does not exist." />
  }

  return (
    <PageLayout title="Comment">
      <RequestState loading={loading} error={error} onRetry={reload} />
      {comment && <CommentDetail comment={comment} />}
    </PageLayout>
  )
}

/*
 * Comentari ja carregat. Guarda el subarbre per actualitzar-lo (respostes noves, edicions i
 * esborrats) sense tornar a carregar la pàgina. Es desmunta mentre useApiData carrega (canvi de
 * ruta o d'usuari). Si s'esborra el comentari de la pàgina, es manté com a "[deleted]" (keepRoots),
 * igual que el retorna GET /api/comments/{id}.
 */
function CommentDetail({ comment }) {
  const [comments, setComments] = useState([comment])

  return (
    <>
      <nav className="comment-context" aria-label="Comment context">
        <Link to={`/submissions/${comment.submission_id}`}>View post</Link>
        {comment.parent_id && (
          <span>
            <span className="comment-separator" aria-hidden="true">|</span>
            <Link to={`/comments/${comment.parent_id}`}>Parent comment</Link>
          </span>
        )}
      </nav>

      <CommentThread
        submissionId={comment.submission_id}
        comments={comments}
        onCommentCreated={(reply) => setComments((current) => addComment(current, reply))}
        onCommentUpdated={(updated) => setComments((current) => replaceComment(current, updated))}
        onCommentDeleted={(id) => setComments((current) => removeComment(current, id, { keepRoots: true }))}
      />
    </>
  )
}
