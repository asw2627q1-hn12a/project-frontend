import { post } from './apiClient.js'

// Crea un comentari arrel o, amb parentId, una resposta. Retorna el comentari creat (esquema CommentTree).
export function createComment(submissionId, { body, parentId = null }) {
  return post(`/api/submissions/${encodeURIComponent(submissionId)}/comments`, { body, parent_id: parentId })
}
