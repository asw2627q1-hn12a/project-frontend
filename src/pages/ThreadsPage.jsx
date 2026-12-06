import { useState } from 'react'
import CommentContext from '../components/CommentContext.jsx'
import CommentThread from '../components/CommentThread.jsx'
import PageLayout from '../components/PageLayout.jsx'
import RequestState from '../components/RequestState.jsx'
import { useApiData } from '../hooks/useApiData.js'
import { useCurrentUser } from '../hooks/useCurrentUser.js'
import { addComment, removeFromThreads, replaceComment } from '../utils/commentTree.js'
import './commentList.css'

/*
 * Threads: /threads → GET /api/threads, amb la clau de l'usuari del selector.
 * Mostra els comentaris de l'usuari, dels més nous als més antics, cadascun amb les seves
 * respostes (esquema CommentTree), i enllaços a la submission i al comentari pare.
 * useApiData torna a carregar la pàgina quan es canvia d'usuari al selector.
 */
export default function ThreadsPage() {
  const { currentUser } = useCurrentUser()
  const { data: threads, loading, error, reload } = useApiData('/api/threads')

  return (
    <PageLayout title="Threads" description={`Comments by ${currentUser.username} and their replies.`}>
      <RequestState loading={loading} error={error} onRetry={reload} />
      {threads && <ThreadList threads={threads} />}
    </PageLayout>
  )
}

/*
 * Fils ja carregats. Els guarda per actualitzar-los (respostes noves, edicions i esborrats) sense
 * tornar a carregar la pàgina, de manera que es vegin igual que després de recarregar-la. Cada fil és d'una submission diferent, així que té el seu
 * CommentThread amb el submission_id del comentari que l'encapçala.
 */
function ThreadList({ threads: initialThreads }) {
  const { currentUser } = useCurrentUser()
  const [threads, setThreads] = useState(initialThreads)

  if (threads.length === 0) return <p className="empty-state">There are no comments yet.</p>

  return (
    <ol className="comment-list">
      {threads.map((thread) => (
        <li key={thread.id} className="comment-list-item">
          <CommentContext comment={thread} />
          <CommentThread
            submissionId={thread.submission_id}
            comments={[thread]}
            onCommentCreated={(comment) => setThreads((current) => addComment(current, comment))}
            onCommentUpdated={(comment) => setThreads((current) => replaceComment(current, comment))}
            onCommentDeleted={(id) => setThreads((current) => removeFromThreads(current, id, currentUser.id))}
          />
        </li>
      ))}
    </ol>
  )
}
