import PageLayout from '../components/PageLayout.jsx'
import SubmissionList from '../components/SubmissionList.jsx'
import { useApiData } from '../hooks/useApiData.js'

/*
 * Pàgina de llistat de submissions a partir d'un endpoint de l'API.
 * Ús: <SubmissionListPage title="New" path="/api/newest" />
 */
export default function SubmissionListPage({ title, description, path }) {
  const { data: submissions } = useApiData(path)

  return (
    <PageLayout title={title} description={description}>
      {submissions && <SubmissionList submissions={submissions} />}
    </PageLayout>
  )
}