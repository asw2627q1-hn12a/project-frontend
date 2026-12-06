import PageLayout from '../components/PageLayout.jsx'
import RequestState from '../components/RequestState.jsx'
import SubmissionList from '../components/SubmissionList.jsx'
import { useApiData } from '../hooks/useApiData.js'

/*
 * Pàgina de llistat de submissions a partir d'un endpoint de l'API.
 * Ús: <SubmissionListPage title="New" path="/api/newest" emptyMessage="..." />
 */
export default function SubmissionListPage({ title, description, path, emptyMessage = 'There are no posts yet.' }) {
  const { data: submissions, loading, error, reload } = useApiData(path)

  return (
    <PageLayout title={title} description={description}>
      <RequestState loading={loading} error={error} onRetry={reload} />
      {submissions && (submissions.length > 0
        ? <SubmissionList submissions={submissions} />
        : <p className="empty-state">{emptyMessage}</p>)}
    </PageLayout>
  )
}