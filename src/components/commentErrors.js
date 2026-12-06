import { ApiError } from '../api/apiClient.js'

/*
 * Missatge per a un error en crear, editar o esborrar un comentari.
 * resource indica què vol dir un 404: 'submission' (comentar una submission) o 'comment'
 * (respondre, editar o esborrar un comentari).
 * Els errors 403 i 422 amb els missatges de validació per camp es tracten a la #113.
 */
export function commentErrorMessage(error, { resource = 'submission' } = {}) {
  // Sense ApiError és un error de xarxa (sense connexió, CORS...).
  if (!(error instanceof ApiError)) return 'Could not connect to the server. Try again.'
  if (error.status === 401) return 'Select a demo user before commenting.'
  if (error.status === 404) return resource === 'comment' ? 'This comment no longer exists.' : 'This post no longer exists.'
  // 5xx: backend aturat o Render despertant-se.
  if (error.status >= 500) return 'The server is not responding. Try again in a moment.'
  return error.message
}
