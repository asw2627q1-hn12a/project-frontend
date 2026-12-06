import { ApiError } from '../api/apiClient.js'

export function validateNewPost(title, url, isLink) {
  const errors = {}
  if (!title.trim()) errors.title = 'Enter a title.'
  const trimmedUrl = url.trim()
  if (isLink && (!/^https?:\/\//i.test(trimmedUrl) || /\s/.test(trimmedUrl) || !URL.canParse(trimmedUrl))) {
    errors.url = 'Enter a valid URL starting with http:// or https://.'
  }
  return errors
}

export function newPostErrors(error, isLink) {
  if (!(error instanceof ApiError)) return { submission: 'Could not publish the post. Try again.' }
  if (error.status === 401) return { submission: "The demo user's API key is not valid." }
  if (error.status === 409) {
    const existingId = error.body?.existing_submission_id
    if (Number.isSafeInteger(existingId) && existingId > 0) {
      return { submission: 'This link has already been posted.', existingId }
    }
  }
  if (error.status === 422) {
    const errors = { submission: 'Please check the fields below.' }
    for (const field of ['title', isLink ? 'url' : 'text']) {
      const messages = error.details?.[field]
      if (Array.isArray(messages)) {
        const message = messages.filter((value) => typeof value === 'string').join(' ')
        if (message) errors[field] = message
      }
    }
    return errors
  }
  return { submission: error.message }
}
