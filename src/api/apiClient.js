/*
 * VITE_API_BASE_URL configura el servidor; per defecte és '' (mateix origen).
 * Ús: setApiKey(key); await get('/api/submissions'); await post('/api/submissions', dades).
 * Els bodies són JSON o FormData. setApiKey(null) elimina la clau en memòria.
 * ApiError exposa status, code, message, body i details; un 204 retorna undefined.
 */
const baseUrl = (import.meta.env?.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')
let apiKey = null

const errorMessages = {
  400: 'La petició no és vàlida',
  401: 'Cal autenticar-se amb una clau API vàlida',
  403: 'No tens permís per fer aquesta operació',
  404: 'No s’ha trobat el recurs',
  409: 'L’operació entra en conflicte amb l’estat del recurs',
  422: 'Les dades no són vàlides',
}

export class ApiError extends Error {
  constructor(status, message, body) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
    this.code = body?.error
    this.details = body?.details
  }
}

// Cert si l'error és un 404 de l'API (p. ex. una submission o un comentari que no existeix).
export function isNotFound(error) {
  return error instanceof ApiError && error.status === 404
}

export function setApiKey(key) {
  apiKey = key || null
}

export async function request(path, { method = 'GET', body, headers, ...options } = {}) {
  if (!/^\/api(?:\/|\?|$)/.test(path)) {
    throw new TypeError('La ruta ha de començar per /api/')
  }

  const requestHeaders = new Headers(headers)
  if (apiKey) requestHeaders.set('X-API-Key', apiKey)
  else requestHeaders.delete('X-API-Key')

  let requestBody = body
  if (body instanceof FormData) {
    requestHeaders.delete('Content-Type')
  } else if (body !== undefined) {
    requestHeaders.set('Content-Type', 'application/json')
    requestBody = JSON.stringify(body)
  }

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    method,
    headers: requestHeaders,
    body: requestBody,
  })

  if (response.status === 204) return undefined

  const text = await response.text()
  let responseBody
  if (text.trim()) {
    try {
      responseBody = JSON.parse(text)
    } catch (error) {
      if (response.ok) throw error
    }
  }

  if (!response.ok) {
    const serverMessage = typeof responseBody?.message === 'string' && responseBody.message.trim()
      ? responseBody.message
      : undefined
    throw new ApiError(
      response.status,
      serverMessage || errorMessages[response.status] || response.statusText || 'Error de la petició',
      responseBody,
    )
  }

  return responseBody
}

export const get = (path, options) => request(path, { ...options, method: 'GET' })
export const post = (path, body, options) => request(path, { ...options, method: 'POST', body })
export const patch = (path, body, options) => request(path, { ...options, method: 'PATCH', body })
export const put = (path, body, options) => request(path, { ...options, method: 'PUT', body })
export const del = (path, options) => request(path, { ...options, method: 'DELETE' })
