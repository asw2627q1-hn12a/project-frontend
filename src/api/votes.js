import { del, post } from './apiClient.js'

const votePath = (resource, id) => `/api/${resource}/${encodeURIComponent(id)}/vote`

export const voteSubmission = (id) => post(votePath('submissions', id))
export const unvoteSubmission = (id) => del(votePath('submissions', id))
export const voteComment = (id) => post(votePath('comments', id))
export const unvoteComment = (id) => del(votePath('comments', id))
