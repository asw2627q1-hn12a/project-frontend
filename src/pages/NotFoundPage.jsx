import { Link } from 'react-router'
import PageLayout from '../components/PageLayout.jsx'

// Per a pagines que no son a les routes
export default function NotFoundPage() {
  return (
    <PageLayout title="Page not found" description="This page is still under construction.">
      <Link to="/">Back to Home</Link>
    </PageLayout>
  )
}