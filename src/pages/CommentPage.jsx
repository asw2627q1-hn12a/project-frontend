import { Link, useParams } from 'react-router'
import { isNotFound } from '../api/apiClient.js'
import CommentTree from '../components/CommentTree.jsx'
import PageLayout from '../components/PageLayout.jsx'
import RequestState from '../components/RequestState.jsx'
import { useApiData } from '../hooks/useApiData.js'
import { parseId } from '../utils/routeParams.js'
import NotFoundPage from './NotFoundPage.jsx'
import './CommentPage.css'

/*
 * Detall d'un comentari: /comments/:id → GET /api/comments/{id}.
 * Mostra el comentari i el seu subarbre de respostes (esquema CommentTree), amb enllaços a la
 * submission i, si és una resposta, al comentari pare.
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
      {comment && (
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

          <CommentTree comments={[comment]} />
        </>
      )}
    </PageLayout>
  )
}
