import { ApiError } from '../api/apiClient.js'

/*
 * Estat d'una petició a l'API: "Loading…" mentre carrega o el missatge d'error amb "Try again".
 * Quan hi ha dades no mostra res. Ús: <RequestState loading={loading} error={error} onRetry={reload} />
 */
export default function RequestState({ loading, error, onRetry }) {
  if (loading) return <p className="request-state" role="status">Loading…</p>
  if (!error) return null

  const message = errorMessage(error)

  return (
    <div className="request-state request-state-error" role="alert">
      <p>{message}</p>
      {onRetry && <button type="button" className="request-state-retry" onClick={onRetry}>Try again</button>}
    </div>
  )
}

function errorMessage(error) {
  // Sense ApiError és un error de xarxa (sense connexió, CORS...).
  if (!(error instanceof ApiError)) return 'Could not connect to the server.'
  // 5xx: backend aturat (el proxy de Vite respon 500) o Render despertant-se (502/503).
  if (error.status >= 500) return 'The server is not responding. Try again in a moment.'
  return error.message
}