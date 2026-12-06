import { ApiError } from '../api/apiClient.js'

/*
 * Missatge per a un error en crear un comentari o una resposta.
 * Els errors 403 i 422 amb els missatges de validació per camp es tracten a la #113.
 */
export function commentErrorMessage(error, { isReply = false } = {}) {
  // Sense ApiError és un error de xarxa (sense connexió, CORS...).
  if (!(error instanceof ApiError)) return 'Could not connect to the server. Try again.'
  if (error.status === 401) return 'Select a demo user before commenting.'
  if (error.status === 404) return isReply ? 'This comment no longer exists.' : 'This post no longer exists.'
  // 5xx: backend aturat o Render despertant-se.
  if (error.status >= 500) return 'The server is not responding. Try again in a moment.'
  return error.message
}
