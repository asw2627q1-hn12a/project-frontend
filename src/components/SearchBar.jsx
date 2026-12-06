import { useNavigate, useSearchParams } from 'react-router'

export default function SearchBar() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''

  function handleSubmit(event) {
    event.preventDefault()
    const q = new FormData(event.currentTarget).get('q').trim()
    if (q) navigate(`/search?${new URLSearchParams({ q })}`)
  }

  return (
    <form className="site-search" role="search" onSubmit={handleSubmit}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 4 4" strokeLinecap="round" />
      </svg>
      {/* key fa que l'input es reiniciï quan canvia la cerca de la URL (enrere/endavant). */}
      <input key={query} type="search" name="q" aria-label="Search posts" placeholder="Search posts" defaultValue={query} />
    </form>
  )
}