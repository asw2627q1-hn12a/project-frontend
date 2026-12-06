import { useCallback, useEffect, useState } from 'react'
import { get } from '../api/apiClient.js'
import { useCurrentUser } from './useCurrentUser.js'

/*
 * Carrega un recurs GET de l'API i el torna a carregar quan canvia la ruta o l'usuari del selector
 * (l'API filtra per usuari: amagades, vots, favorits...).
 * Retorna { data, error, loading, reload }. reload() torna a fer la petició (botó "Try again").
 * Les respostes antigues s'ignoren.
  * Amb path null no es fa cap petició (p. ex. una cerca buida).
 */
export function useApiData(path) {
  const { currentUser } = useCurrentUser()
    const [attempt, setAttempt] = useState(0) //Afegir numero de retries
    const requestKey = `${currentUser.id} ${path} ${attempt}`
  const [result, setResult] = useState({ key: null, data: undefined, error: null })

  useEffect(() => {
    if (!path) return undefined
    let ignore = false

    get(path).then(
      (data) => { if (!ignore) setResult({ key: requestKey, data, error: null }) },
      (error) => { if (!ignore) setResult({ key: requestKey, data: undefined, error }) },
    )

    return () => { ignore = true }
  }, [path, requestKey])

  const reload = useCallback(() => setAttempt((count) => count + 1), [])

  if (!path) return { data: undefined, error: null, loading: false, reload }
  // Mentre no arriba la resposta de la petició actual, no es mostren dades d'una petició anterior.
  if (result.key !== requestKey) return { data: undefined, error: null, loading: true, reload }
  return { data: result.data, error: result.error, loading: false, reload }
}