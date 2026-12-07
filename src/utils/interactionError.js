import { ApiError } from '../api/apiClient.js'

export function describeInteractionError(error, { action = 'vote', resourceType = 'submission' } = {}) {
  const fallback = { message: 'Could not complete the action. Try again.' }
  if (!(error instanceof ApiError)) return fallback
  if (error.status === 401) return { message: "The demo user's API key is not valid." }
  if (error.status === 403) {
    if (action !== 'vote') return fallback
    return {
      message: resourceType === 'comment'
        ? "You can't vote for your own or a deleted comment."
        : "You can't vote for your own post.",
    }
  }
  if (error.status === 404) {
    return { message: resourceType === 'comment' ? 'This comment no longer exists.' : 'This post no longer exists.' }
  }
  if (error.status === 409) {
    switch (action) {
      case 'vote': return { voted: true }
      case 'unvote': return { voted: false }
      case 'hide': return { hidden: true }
      case 'unhide': return { hidden: false }
    }
  }
  return fallback
}
