import { del, post, put } from './apiClient.js'

const commentPath = (id) => `/api/comments/${encodeURIComponent(id)}`

// Crea un comentari arrel o, amb parentId, una resposta. Retorna el comentari creat (esquema CommentTree).
export function createComment(submissionId, { body, parentId = null }) {
  return post(`/api/submissions/${encodeURIComponent(submissionId)}/comments`, { body, parent_id: parentId })
}

// Edita el text d'un comentari propi. Retorna el comentari editat (esquema CommentTree).
export function updateComment(id, body) {
  return put(commentPath(id), { body })
}

// Esborra (soft delete) un comentari propi. L'API respon 204 i conserva les respostes.
export function deleteComment(id) {
  return del(commentPath(id))
}
