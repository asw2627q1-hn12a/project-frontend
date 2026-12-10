import PageLayout from '../components/PageLayout.jsx'
import RequestState from '../components/RequestState.jsx'
import SubmissionList from '../components/SubmissionList.jsx'
import { useApiData } from '../hooks/useApiData.js'

/*
 * Pàgina de llistat de submissions a partir d'un endpoint de l'API.
 * Ús: <SubmissionListPage title="New" path="/api/newest" emptyMessage="..." />
 * rowComponent es passa a SubmissionList per permetre files amb estat local del vot.
 * renderVote, renderFavorite i renderActions reben (submission, reload): així una acció
 * com hide pot tornar a carregar la llista quan acaba.
 */
export default function SubmissionListPage({
  title,
  description,
  path,
  emptyMessage = 'There are no posts yet.',
  rowComponent,
  renderVote,
  renderFavorite,
  renderActions,
}) {
  const { data: submissions, loading, error, reload } = useApiData(path)
  const withReload = (render) => render && ((submission) => render(submission, reload))

  return (
    <PageLayout title={title} description={description}>
      <RequestState loading={loading} error={error} onRetry={reload} />
      {submissions && (submissions.length > 0
        ? (
          <SubmissionList
            submissions={submissions}
            rowComponent={rowComponent}
            renderVote={withReload(renderVote)}
            renderFavorite={withReload(renderFavorite)}
            renderActions={withReload(renderActions)}
          />
        )
        : <p className="empty-state">{emptyMessage}</p>)}
    </PageLayout>
  )
}
