import { ApiError } from '../api/apiClient.js'

const fieldLabels = { about: 'About', email: 'Email' }

/*
 * Errors en desar el perfil (PATCH /api/users/{id}) per mostrar-los al formulari.
 * Retorna { about, email, form }: els dos primers van al costat del seu camp i form a sota del
 * formulari. Un 422 porta a details els missatges de cada camp (p. ex. { email: ["is invalid"] }),
 * que es mostren amb el nom del camp ("Email is invalid.").
 */
export function profileErrors(error) {
  // Sense ApiError és un error de xarxa (sense connexió, CORS...).
  if (!(error instanceof ApiError)) return { form: 'Could not connect to the server. Try again.' }
  if (error.status === 401) return { form: 'Select a demo user before editing your profile.' }
  if (error.status === 403) return { form: 'You can only edit your own profile.' }
  if (error.status === 422) return validationErrors(error.details)
  // 5xx: backend aturat o Render despertant-se.
  if (error.status >= 500) return { form: 'The server is not responding. Try again in a moment.' }
  return { form: error.message }
}

function validationErrors(details) {
  const errors = {}
  for (const [field, label] of Object.entries(fieldLabels)) {
    const messages = Array.isArray(details?.[field])
      ? details[field].filter((message) => typeof message === 'string' && message)
      : []
    if (messages.length > 0) errors[field] = `${label} ${messages.join(', ')}.`
  }
  // Sense detalls dels camps del formulari, un missatge general en lloc de "Validation failed".
  return Object.keys(errors).length > 0 ? errors : { form: 'The profile is not valid. Check it and try again.' }
}
