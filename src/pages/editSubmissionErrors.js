import { ApiError } from '../api/apiClient.js'

export function editSubmissionErrors(error) {
  if (!(error instanceof ApiError)) return { submission: 'Could not save your changes. Try again.' }
  if (error.status === 401) return { submission: "The demo user's API key is not valid." }
  if (error.status === 403) return { submission: 'Only the author can edit this post.' }
  if (error.status === 404) return { submission: 'This post no longer exists.' }
  if (error.status === 409) {
    const id = error.body?.existing_submission_id
    return {
      submission: 'This link has already been posted.',
      ...(Number.isSafeInteger(id) && id > 0 ? { existingId: id } : {}),
    }
  }
  if (error.status === 422) {
    const errors = { submission: 'Please check the fields below.' }
    for (const field of ['title', 'url', 'text']) {
      const messages = error.details?.[field]
      if (Array.isArray(messages)) {
        const message = messages.filter((value) => typeof value === 'string').join(' ')
        if (message) errors[field] = message
      }
    }
    return errors
  }
  return { submission: error.message || 'Could not save your changes. Try again.' }
}
