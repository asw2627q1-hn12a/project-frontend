import { Link } from 'react-router'
import PageLayout from '../components/PageLayout.jsx'

/*
 * Per a pàgines que no són a les routes i, amb title i description, per a un recurs que no existeix
 * (p. ex. <NotFoundPage title="Post not found" description="..." /> a /submissions/999).
 */
export default function NotFoundPage({
  title = 'Page not found',
  description = 'The page you are looking for does not exist.',
}) {
  return (
    <PageLayout title={title} description={description}>
      <Link to="/">Back to Home</Link>
    </PageLayout>
  )
}