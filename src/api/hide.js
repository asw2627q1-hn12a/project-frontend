import { del, post } from './apiClient.js'

export function hideSubmission(id) {
  return post(`/api/submissions/${encodeURIComponent(id)}/hide`)
}

export function unhideSubmission(id) {
  return del(`/api/submissions/${encodeURIComponent(id)}/hide`)
}
