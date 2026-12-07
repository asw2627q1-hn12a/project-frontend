import { put } from './apiClient.js'

/*
 * Avatar i banner del perfil propi (#141). kind és 'avatar' o 'banner'.
 * PUT /api/users/{id}/{kind} envia el fitxer en multipart amb el camp image.
 * Retorna el perfil actualitzat (User).
 */
export function uploadUserImage(userId, kind, file) {
  const body = new FormData()
  body.append('image', file)
  return put(imagePath(userId, kind), body)
}

function imagePath(userId, kind) {
  return `/api/users/${encodeURIComponent(userId)}/${kind}`
}
