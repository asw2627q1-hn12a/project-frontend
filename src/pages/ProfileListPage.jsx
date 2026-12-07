import { useState } from 'react'
import { useParams } from 'react-router'
import { isNotFound } from '../api/apiClient.js'
import CommentContext from '../components/CommentContext.jsx'
import CommentThread from '../components/CommentThread.jsx'
import HideButton from '../components/HideButton.jsx'
import PageLayout from '../components/PageLayout.jsx'
import ProfileNav from '../components/ProfileNav.jsx'
import RequestState from '../components/RequestState.jsx'
import VotableSubmissionRow from '../components/VotableSubmissionRow.jsx'
import { profileLists } from '../config/profileLists.js'
import { useApiData } from '../hooks/useApiData.js'
import { useCurrentUser } from '../hooks/useCurrentUser.js'
import { removeComment, replaceComment } from '../utils/commentTree.js'
import { parseId } from '../utils/routeParams.js'
import NotFoundPage from './NotFoundPage.jsx'
import './commentList.css'

/*
 * Llistes del perfil d'un usuari (#139): /users/:id/:list → GET /api/users/{id}/{list}.
 * Una sola pàgina per a totes les llistes de config/profileLists.js: les de submissions es
 * mostren amb files votables i les de comentaris amb el seu context, com a /newcomments.
 * Mostra el 404 si l'id no és vàlid, la llista no existeix o l'usuari no existeix.
 * Les llistes privades (#140) només les pot veure el propietari: als altres l'API respon 403, també
 * si hi entren per l'URL, i la pàgina ho explica en lloc de mostrar l'error amb "Try again".
 * useApiData torna a carregar la llista quan es canvia d'usuari al selector.
 */
export default function ProfileListPage() {
  const params = useParams()
  const id = parseId(params.id)
  const list = Object.hasOwn(profileLists, params.list) ? profileLists[params.list] : undefined
  const { currentUser } = useCurrentUser()
  const { data: items, loading, error, reload } = useApiData(id && list ? `/api/users/${id}/${params.list}` : null)

  if (!id || !list) return <NotFoundPage />
  if (isNotFound(error)) return <NotFoundPage title="User not found" description="This user does not exist." />

  return (
    <PageLayout title={list.title}>
      <ProfileNav userId={id} isOwner={currentUser.id === id} />
      {error?.status === 403
        ? <PrivateListMessage />
        : <RequestState loading={loading} error={error} onRetry={reload} />}
      {items && (list.kind === 'submissions'
        ? <ProfileSubmissionList submissions={items} hidden={params.list === 'hidden'} />
        : <ProfileCommentList comments={items} userId={id} listName={params.list} />)}
    </PageLayout>
  )
}

// Missatge per a una llista privada d'un altre usuari (403), sense "Try again": no se'n surt tornant-hi.
export function PrivateListMessage() {
  return (
    <div className="request-state request-state-error" role="alert">
      <p>This list is private. Only the owner of this profile can see it.</p>
    </div>
  )
}

/*
 * Submissions ja carregades, amb el vot a cada fila (VotableSubmissionRow) i numerades com a
 * SubmissionList. A la llista hidden, cada fila té el botó unhide (HideButton) i, quan la
 * submission es desamaga, es treu de la llista sense tornar-la a carregar.
 */
export function ProfileSubmissionList({ submissions: initialSubmissions, hidden = false }) {
  const [submissions, setSubmissions] = useState(initialSubmissions)
  const removeSubmission = (id) => setSubmissions((current) => current.filter((submission) => submission.id !== id))

  if (submissions.length === 0) return <p className="empty-state">There are no posts yet.</p>

  return (
    <ol className="submission-list">
      {submissions.map((submission, index) => (
        <li key={submission.id}>
          <VotableSubmissionRow
            submission={submission}
            rank={index + 1}
            actions={hidden && (
              <HideButton key="hide" id={submission.id} hidden onUnhidden={() => removeSubmission(submission.id)} />
            )}
          />
        </li>
      ))}
    </ol>
  )
}

/*
 * Comentaris ja carregats (esquema Comment, sense respostes), com a RecentCommentsPage. Els guarda
 * per actualitzar-los sense tornar a carregar la pàgina, igual que els retornaria l'API:
 *  - una resposta de l'usuari del perfil va al principi de la seva llista "comments" (la més nova);
 *    a les altres llistes no hi surt.
 *  - un comentari esborrat es treu, perquè l'API no retorna els esborrats en aquestes llistes.
 */
export function ProfileCommentList({ comments: initialComments, userId, listName }) {
  // CommentThread i els helpers de l'arbre necessiten replies, que aquestes llistes no retornen.
  const [comments, setComments] = useState(() => initialComments.map((comment) => ({ ...comment, replies: [] })))

  function handleCommentCreated(reply) {
    if (listName === 'comments' && reply.author?.id === userId) {
      setComments((current) => [{ ...reply, replies: [] }, ...current])
    }
  }

  if (comments.length === 0) return <p className="empty-state">There are no comments yet.</p>

  return (
    <ol className="comment-list">
      {comments.map((comment) => (
        <li key={comment.id} className="comment-list-item">
          <CommentContext comment={comment} />
          <CommentThread
            submissionId={comment.submission_id}
            comments={[comment]}
            onCommentCreated={handleCommentCreated}
            onCommentUpdated={(updated) => setComments((current) => replaceComment(current, updated))}
            onCommentDeleted={(id) => setComments((current) => removeComment(current, id))}
          />
        </li>
      ))}
    </ol>
  )
}
