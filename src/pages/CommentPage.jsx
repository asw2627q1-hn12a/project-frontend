import { Link, useParams } from 'react-router'
import { isNotFound } from '../api/apiClient.js'
import PageLayout from '../components/PageLayout.jsx'
import RequestState from '../components/RequestState.jsx'
import { useApiData } from '../hooks/useApiData.js'
import { parseId } from '../utils/routeParams.js'
import NotFoundPage from './NotFoundPage.jsx'

/*
 * Detall d'un comentari: /comments/:id → GET /api/comments/{id}.
 * Mostra "Loading…" mentre carrega i el 404 si l'id no és vàlid o el comentari no existeix.
 * Un comentari eliminat no és un 404: l'API el retorna amb deleted true i sense body ni author.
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
          <p>{comment.deleted ? '[deleted]' : comment.body}</p>
          <Link to={`/submissions/${comment.submission_id}`}>View post</Link>
        </>
      )}
    </PageLayout>
  )
}
