import { ApiError } from '../api/apiClient.js'

// Missatge del 403 per a les accions sobre un comentari existent (#113).
const forbiddenMessages = {
  edit: "You can't edit this comment. Only its author can, and not after it has been deleted.",
  delete: "You can't delete this comment. Only its author can, and not if it has already been deleted.",
}

/*
 * Missatge per a un error en comentar, respondre, editar o esborrar un comentari.
 * action: 'comment' (comentari arrel), 'reply', 'edit' o 'delete'. Indica què vol dir un 404
 * (la submission o el comentari ja no existeixen) i quin text es mostra per als 403 i 422.
 */
export function commentErrorMessage(error, { action = 'comment' } = {}) {
  // Sense ApiError és un error de xarxa (sense connexió, CORS...).
  if (!(error instanceof ApiError)) return 'Could not connect to the server. Try again.'
  if (error.status === 401) return 'Select a demo user before commenting.'
  if (error.status === 403 && forbiddenMessages[action]) return forbiddenMessages[action]
  if (error.status === 404) return action === 'comment' ? 'This post no longer exists.' : 'This comment no longer exists.'
  if (error.status === 422) return validationMessage(error, action === 'reply' ? 'Reply' : 'Comment')
  // 5xx: backend aturat o Render despertant-se.
  if (error.status >= 500) return 'The server is not responding. Try again in a moment.'
  return error.message
}

/*
 * 422: l'API retorna els errors de validació per camp a details (p. ex. { body: ["can't be blank"] }).
 * Els del text es mostren amb el nom del camp ("Comment can't be blank."). Sense detalls del text,
 * un missatge general en lloc de "Validation failed".
 */
function validationMessage(error, label) {
  const messages = error.details?.body
  const bodyMessages = Array.isArray(messages) ? messages.filter((message) => typeof message === 'string' && message) : []

  return bodyMessages.length > 0
    ? `${label} ${bodyMessages.join(', ')}.`
    : `The ${label.toLowerCase()} is not valid. Check it and try again.`
}
