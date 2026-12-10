import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { del, isNotFound } from '../api/apiClient.js'
import CommentForm from '../components/CommentForm.jsx'
import CommentThread from '../components/CommentThread.jsx'
import HideButton from '../components/HideButton.jsx'
import PageLayout from '../components/PageLayout.jsx'
import RequestState from '../components/RequestState.jsx'
import VotableSubmissionRow from '../components/VotableSubmissionRow.jsx'
import { useApiData } from '../hooks/useApiData.js'
import { useCurrentUser } from '../hooks/useCurrentUser.js'
import { addComment, removeComment, replaceComment } from '../utils/commentTree.js'
import { parseId } from '../utils/routeParams.js'
import NotFoundPage from './NotFoundPage.jsx'
import './SubmissionPage.css'

/*
 * Detall d'una submission: /submissions/:id → GET /api/submissions/{id}.
 * Mostra la submission, el seu text (Ask), el formulari per comentar i l'arbre complet de
 * comentaris amb "reply" a cada comentari i "edit" i "delete" als propis (esquema SubmissionDetail).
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
      {submission && <SubmissionDetail submission={submission} />}
    </PageLayout>
  )
}

/*
 * Contingut de la submission ja carregada. Guarda els comentaris per actualitzar-los (nous,
 * editats i esborrats) sense tornar a carregar la pàgina. Mentre useApiData carrega (canvi de
 * ruta o d'usuari) no hi ha submission i el component es desmunta, així que en tornar a muntar-se
 * parteix de les dades noves.
 */
export function SubmissionDetail({ submission }) {
  const { currentUser } = useCurrentUser()
  const location = useLocation()
  const navigate = useNavigate()
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [hidden, setHidden] = useState(submission.hidden)
  const [comments, setComments] = useState(submission.comments)
  // Diferència amb comments_count: +1 per cada comentari creat i -1 per cada comentari esborrat.
  const [countChange, setCountChange] = useState(0)

  async function handleDelete() {
    if (deleting || !window.confirm('Delete this post and all its comments? This cannot be undone.')) return
    setDeleting(true)
    setDeleteError('')
    try {
      await del(`/api/submissions/${submission.id}`)
      navigate(location.state?.from || '/', { replace: true })
    } catch {
      setDeleteError('Could not delete this post. Please try again.')
      setDeleting(false)
    }
  }

  function handleCommentCreated(comment) {
    setComments((current) => addComment(current, comment))
    setCountChange((change) => change + 1)
  }

  function handleCommentDeleted(id) {
    setComments((current) => removeComment(current, id))
    setCountChange((change) => change - 1)
  }

  return (
    <>
      <SubmissionDetailRow
        submission={{ ...submission, comments_count: Math.max(0, submission.comments_count + countChange) }}
        hidden={hidden}
        onHiddenChange={setHidden}
      />
      {submission.text && <p className="submission-text">{submission.text}</p>}
      {submission.author?.id === currentUser.id && (
        <div className="submission-actions" aria-label="Post actions">
          <Link className="submission-action-edit" to={`/submissions/${submission.id}/edit`} state={{ from: location.state?.from }}>Edit post</Link>
          <button type="button" className="submission-action-delete" disabled={deleting} onClick={handleDelete}>
            {deleting ? 'Deleting…' : 'Delete post'}
          </button>
        </div>
      )}
      {deleteError && <p className="submission-action-error" role="alert">{deleteError}</p>}

      <section className="submission-comments" aria-label="Comments">
        <CommentForm submissionId={submission.id} onCreated={handleCommentCreated} />
        {comments.length > 0
          ? (
            <CommentThread
              submissionId={submission.id}
              comments={comments}
              onCommentCreated={handleCommentCreated}
              onCommentUpdated={(comment) => setComments((current) => replaceComment(current, comment))}
              onCommentDeleted={handleCommentDeleted}
            />
          )
          : <p className="empty-state">There are no comments yet.</p>}
      </section>
    </>
  )
}

export function SubmissionDetailRow({ submission, hidden, onHiddenChange }) {
  return (
    <VotableSubmissionRow
      className="submission-detail-row"
      submission={submission}
      actions={(
        <HideButton
          key="hide"
          id={submission.id}
          hidden={hidden}
          onHidden={() => onHiddenChange(true)}
          onUnhidden={() => onHiddenChange(false)}
        />
      )}
    />
  )
}
