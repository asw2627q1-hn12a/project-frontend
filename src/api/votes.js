import { del, get, post } from './apiClient.js'

const votePath = (resource, id) => `/api/${resource}/${encodeURIComponent(id)}/vote`

export const voteSubmission = (id) => post(votePath('submissions', id))
export const unvoteSubmission = (id) => del(votePath('submissions', id))
export const voteComment = (id) => post(votePath('comments', id))
export const unvoteComment = (id) => del(votePath('comments', id))

export async function getVoteState(resourceType, id) {
  const resource = resourceType === 'submission' ? 'submissions' : 'comments'
  const state = await get(`/api/${resource}/${encodeURIComponent(id)}`)
  return { voted: state.voted, points: state.points }
}
