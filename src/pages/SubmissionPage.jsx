import { useState } from 'react'
import { useParams } from 'react-router'
import { isNotFound } from '../api/apiClient.js'
import CommentForm from '../components/CommentForm.jsx'
import CommentThread from '../components/CommentThread.jsx'
import PageLayout from '../components/PageLayout.jsx'
import RequestState from '../components/RequestState.jsx'
import VotableSubmissionRow from '../components/VotableSubmissionRow.jsx'
import { useApiData } from '../hooks/useApiData.js'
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
function SubmissionDetail({ submission }) {
  const [comments, setComments] = useState(submission.comments)
  // Diferència amb comments_count: +1 per cada comentari creat i -1 per cada comentari esborrat.
  const [countChange, setCountChange] = useState(0)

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
      <VotableSubmissionRow submission={{ ...submission, comments_count: Math.max(0, submission.comments_count + countChange) }} />
      {submission.text && <p className="submission-text">{submission.text}</p>}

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
