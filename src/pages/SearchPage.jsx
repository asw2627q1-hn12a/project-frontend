import { useSearchParams } from 'react-router'
import SubmissionListPage from './SubmissionListPage.jsx'

// Resultats de la cerca per títol. El text arriba des de la barra de cerca com a /search?q=...
export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = (searchParams.get('q') ?? '').trim()

  // L'API respon 400 amb un text buit, així que en aquest cas no es fa la petició.
  const path = query ? `/api/submissions?${new URLSearchParams({ q: query })}` : null
  const description = query
    ? `Results for “${query}”`
    : 'Write something in the search bar to find posts by title.'

  return (
    <SubmissionListPage
      title="Search"
      description={description}
      path={path}
      emptyMessage={`No posts match “${query}”.`}
    />
  )
}