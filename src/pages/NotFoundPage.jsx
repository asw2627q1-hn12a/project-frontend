import { Link } from 'react-router'
import PageLayout from '../components/PageLayout.jsx'

// Per a pagines que no son a les routes
export default function NotFoundPage() {
  return (
    <PageLayout title="Page not found" description="The page you are looking for does not exist.">
      <Link to="/">Back to Home</Link>
    </PageLayout>
  )
}