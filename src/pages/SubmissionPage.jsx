import { useParams } from 'react-router'
import { isNotFound } from '../api/apiClient.js'
import CommentTree from '../components/CommentTree.jsx'
import PageLayout from '../components/PageLayout.jsx'
import RequestState from '../components/RequestState.jsx'
import VotableSubmissionRow from '../components/VotableSubmissionRow.jsx'
import { useApiData } from '../hooks/useApiData.js'
import { parseId } from '../utils/routeParams.js'
import NotFoundPage from './NotFoundPage.jsx'
import './SubmissionPage.css'

/*
 * Detall d'una submission: /submissions/:id → GET /api/submissions/{id}.
 * Mostra la submission, el seu text (Ask) i l'arbre complet de comentaris (esquema SubmissionDetail).
 * Mostra "Loading…" mentre carrega i el 404 si l'id no és vàlid o la submission no existeix.
 * Els altres errors (xarxa, 5xx, 401) es mostren amb RequestState i el botó "Try again".
 */
export default function SubmissionPage() {
  const id = parseId(useParams().id)
  const { data: submission, loading, error, reload } = useApiData(id ? `/api/submissions/${id}` : null)

  if (!id || isNotFound(error)) {
    return <NotFoundPage title="Post not found" description="This post does not exist or has been deleted." />
  }

  return (
    <PageLayout title="Post">
      <RequestState loading={loading} error={error} onRetry={reload} />
      {submission && (
        <>
          <VotableSubmissionRow submission={submission} />
          {submission.text && <p className="submission-text">{submission.text}</p>}

          <section className="submission-comments" aria-label="Comments">
            {submission.comments.length > 0
              ? <CommentTree comments={submission.comments} />
              : <p className="empty-state">There are no comments yet.</p>}
          </section>
        </>
      )}
    </PageLayout>
  )
}
