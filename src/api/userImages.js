import { del, put } from './apiClient.js'

/*
 * Avatar i banner del perfil propi (#141). kind és 'avatar' o 'banner'.
 * PUT /api/users/{id}/{kind} envia el fitxer en multipart amb el camp image;
 * DELETE /api/users/{id}/{kind} torna la imatge per defecte. Totes dues retornen el perfil (User).
 */
export function uploadUserImage(userId, kind, file) {
  const body = new FormData()
  body.append('image', file)
  return put(imagePath(userId, kind), body)
}

export function deleteUserImage(userId, kind) {
  return del(imagePath(userId, kind))
}

function imagePath(userId, kind) {
  return `/api/users/${encodeURIComponent(userId)}/${kind}`
}
