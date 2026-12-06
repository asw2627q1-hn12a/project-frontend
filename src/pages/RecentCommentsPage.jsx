import { useState } from 'react'
import CommentContext from '../components/CommentContext.jsx'
import CommentThread from '../components/CommentThread.jsx'
import PageLayout from '../components/PageLayout.jsx'
import RequestState from '../components/RequestState.jsx'
import { useApiData } from '../hooks/useApiData.js'
import { removeComment, replaceComment } from '../utils/commentTree.js'
import './commentList.css'

/*
 * Comentaris recents: /newcomments → GET /api/comments.
 * Mostra els 30 comentaris més recents de totes les submissions, dels més nous als més antics
 * (esquema Comment, sense respostes), amb enllaços a la submission i al comentari pare.
 * useApiData torna a carregar la llista quan es canvia d'usuari al selector (vots i accions pròpies).
 */
export default function RecentCommentsPage() {
  const { data: comments, loading, error, reload } = useApiData('/api/comments')

  return (
    <PageLayout title="Comments" description="The most recent comments on all posts.">
      <RequestState loading={loading} error={error} onRetry={reload} />
      {comments && <RecentCommentList comments={comments} />}
    </PageLayout>
  )
}

/*
 * Comentaris ja carregats. Els guarda per actualitzar-los sense tornar a carregar la pàgina, igual
 * que els retornaria l'API en recarregar:
 *  - una resposta nova és el comentari més recent, així que va al principi de la llista;
 *  - un comentari esborrat manté el seu lloc com a "[deleted]".
 * Cada comentari és d'una submission diferent, així que té el seu CommentThread.
 */
function RecentCommentList({ comments: initialComments }) {
  // L'API no retorna replies en aquesta llista; CommentThread i els helpers de l'arbre les necessiten.
  const [comments, setComments] = useState(() => initialComments.map((comment) => ({ ...comment, replies: [] })))

  if (comments.length === 0) return <p className="empty-state">There are no comments yet.</p>

  return (
    <ol className="comment-list">
      {comments.map((comment) => (
        <li key={comment.id} className="comment-list-item">
          <CommentContext comment={comment} />
          <CommentThread
            submissionId={comment.submission_id}
            comments={[comment]}
            onCommentCreated={(reply) => setComments((current) => [{ ...reply, replies: [] }, ...current])}
            onCommentUpdated={(updated) => setComments((current) => replaceComment(current, updated))}
            onCommentDeleted={(id) => setComments((current) => removeComment(current, id, { keepRoots: true }))}
          />
        </li>
      ))}
    </ol>
  )
}
