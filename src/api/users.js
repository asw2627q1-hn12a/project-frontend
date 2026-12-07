import { patch } from './apiClient.js'

// Ruta del perfil d'un usuari: GET /api/users/{id} (amb useApiData) i PATCH per editar-lo.
export const userPath = (id) => `/api/users/${encodeURIComponent(id)}`

// Edita l'about i l'email del perfil propi. Retorna el perfil actualitzat (esquema User, amb email).
export function updateUser(id, { about, email }) {
  return patch(userPath(id), { about, email })
}
