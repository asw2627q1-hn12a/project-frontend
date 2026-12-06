import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { afterEach, beforeEach, mock, test } from 'node:test'
import { ApiError, del, get, isNotFound, patch, post, put, request, setApiKey } from './apiClient.js'
import { findUserById, getInitialUser } from '../config/currentUser.js'

let fetchMock

beforeEach(() => {
  setApiKey('test-api-key')
  fetchMock = mock.method(globalThis, 'fetch', async () => Response.json({ id: 1 }))
})

afterEach(() => {
  setApiKey(null)
  mock.restoreAll()
})

test('els helpers envien el verb HTTP i la clau a totes les peticions', async () => {
  for (const [helper, method] of [
    [get, 'GET'], [post, 'POST'], [patch, 'PATCH'], [put, 'PUT'], [del, 'DELETE'],
  ]) {
    assert.deepEqual(await helper('/api/submissions'), { id: 1 })
    const [url, options] = fetchMock.mock.calls.at(-1).arguments
    assert.equal(url, '/api/submissions')
    assert.equal(options.method, method)
    assert.equal(options.headers.get('X-API-Key'), 'test-api-key')
    assert.equal(options.headers.has('Content-Type'), false)
    assert.equal(options.body, undefined)
  }
})

test('la URL base admet valor absent, buit, prefix i barres finals', async () => {
  const source = await readFile(new URL('./apiClient.js', import.meta.url), 'utf8')
  for (const [base, expected] of [
    [undefined, '/api/submissions?page=2'],
    ['', '/api/submissions?page=2'],
    ['https://api.example.test/', 'https://api.example.test/api/submissions?page=2'],
    ['https://api.example.test/prefix///', 'https://api.example.test/prefix/api/submissions?page=2'],
  ]) {
    // Inicialitza import.meta.env com fa Vite, sense canviar el codi del client.
    const moduleSource = `import.meta.env = ${JSON.stringify({ VITE_API_BASE_URL: base })};\n${source}`
    const client = await import(`data:text/javascript,${encodeURIComponent(moduleSource)}`)
    await client.get('/api/submissions?page=2')
    assert.equal(fetchMock.mock.calls.at(-1).arguments[0], expected)
  }
})

test('cada petició consulta la clau vigent i es pot eliminar', async () => {
  for (const key of ['first-test-key', 'second-test-key', null, '', undefined]) {
    setApiKey(key)
    await get('/api/submissions', { headers: { 'X-API-Key': 'obsolete-test-key' } })
    assert.equal(fetchMock.mock.calls.at(-1).arguments[1].headers.get('X-API-Key'), key || null)
  }
})

test('la selecció inicial i el canvi d’ID string fan servir la clau de l’usuari corresponent', async () => {
  const users = [
    { id: 11, username: 'pg', apiKey: 'test-pg-key' },
    { id: 22, username: 'dhh', apiKey: 'test-dhh-key' },
  ]
  const initialUser = getInitialUser(users, () => 'pg')
  setApiKey(initialUser.apiKey)
  await get('/api/submissions')
  assert.equal(fetchMock.mock.calls.at(-1).arguments[1].headers.get('X-API-Key'), 'test-pg-key')

  const selectedUser = findUserById(users, '22')
  assert.equal(selectedUser.id, 22)
  setApiKey(selectedUser.apiKey)
  await get('/api/submissions')
  assert.equal(fetchMock.mock.calls.at(-1).arguments[1].headers.get('X-API-Key'), 'test-dhh-key')
})

test('post, patch i put serialitzen JSON i conserven les altres capçaleres', async () => {
  for (const helper of [post, patch, put]) {
    for (const body of [{ title: 'Títol' }, [1, 2], null, false, 0, 'text']) {
      await helper('/api/submissions', body, { headers: { Accept: 'application/json' } })
      const options = fetchMock.mock.calls.at(-1).arguments[1]
      assert.equal(options.body, JSON.stringify(body))
      assert.equal(options.headers.get('Content-Type'), 'application/json')
      assert.equal(options.headers.get('Accept'), 'application/json')
    }
  }
})

test('FormData arriba intacte i sense Content-Type, també si el caller el proporciona', async () => {
  const form = new FormData()
  form.append('user[avatar]', new Blob(['image'], { type: 'image/png' }), 'avatar.png')
  form.append('user[banner]', new Blob(['banner'], { type: 'image/png' }), 'banner.png')
  for (const helper of [post, patch, put]) {
    await helper('/api/users/1', form, { headers: { 'Content-Type': 'application/json' } })
    const options = fetchMock.mock.calls.at(-1).arguments[1]
    assert.equal(options.body, form)
    assert.equal(options.headers.has('Content-Type'), false)
    assert.equal(options.headers.get('X-API-Key'), 'test-api-key')
  }
})

test('request accepta headers de tipus Headers i transmet el signal', async () => {
  const controller = new AbortController()
  const headers = new Headers({ Accept: 'application/json' })
  await request('/api/submissions/1', { method: 'DELETE', headers, signal: controller.signal })
  const options = fetchMock.mock.calls.at(-1).arguments[1]
  assert.equal(options.method, 'DELETE')
  assert.equal(options.signal, controller.signal)
  assert.equal(options.headers.get('Accept'), 'application/json')
  assert.equal(headers.has('X-API-Key'), false)
})

test('rebutja rutes alienes a /api abans de cridar fetch', async () => {
  for (const path of ['/posts', '/apiculture', '//external.example.test/api/submissions', 'https://external.example.test/api/submissions']) {
    await assert.rejects(get(path), TypeError)
  }
  assert.equal(fetchMock.mock.callCount(), 0)
})

test('204 retorna undefined sense llegir el body', async () => {
  const text = mock.fn(() => { throw new Error('No s’ha de llegir el body') })
  fetchMock.mock.mockImplementation(async () => ({ status: 204, ok: true, text }))
  assert.equal(await del('/api/submissions/1'), undefined)
  assert.equal(text.mock.callCount(), 0)
})

test('una resposta correcta buida retorna undefined', async () => {
  fetchMock.mock.mockImplementation(async () => new Response(''))
  assert.equal(await get('/api/submissions'), undefined)
})

for (const [status, message] of [
  [400, /petició/], [401, /autenticar/], [403, /permís/],
  [404, /recurs/], [409, /conflicte/], [422, /dades/],
]) {
  test(`${status} sense body produeix un ApiError amb missatge específic`, async () => {
    fetchMock.mock.mockImplementation(async () => new Response(null, { status }))
    await assert.rejects(get('/api/submissions'), (error) => {
      assert.ok(error instanceof ApiError)
      assert.ok(error instanceof Error)
      assert.equal(error.name, 'ApiError')
      assert.equal(error.status, status)
      assert.match(error.message, message)
      assert.equal(error.body, undefined)
      assert.equal(error.code, undefined)
      assert.equal(error.details, undefined)
      return true
    })
  })
}

test('422 conserva el codi i els detalls de validació de Rails per camp', async () => {
  const body = {
    error: 'validation_failed',
    message: 'Validation failed',
    details: { title: ["can't be blank"] },
  }
  fetchMock.mock.mockImplementation(async () => Response.json(body, { status: 422 }))
  await assert.rejects(post('/api/submissions', {}), (error) => {
    assert.ok(error instanceof ApiError)
    assert.equal(error.status, 422)
    assert.equal(error.code, 'validation_failed')
    assert.equal(error.message, 'Validation failed')
    assert.deepEqual(error.details, { title: ["can't be blank"] })
    assert.deepEqual(error.body, body)
    return true
  })
})

test('401 conserva el codi, el missatge i els detalls de Rails', async () => {
  const body = { error: 'unauthorized', message: 'Missing or invalid API key' }
  fetchMock.mock.mockImplementation(async () => Response.json(body, { status: 401 }))
  await assert.rejects(get('/api/submissions'), (error) => {
    assert.ok(error instanceof ApiError)
    assert.equal(error.status, 401)
    assert.equal(error.code, 'unauthorized')
    assert.equal(error.message, 'Missing or invalid API key')
    assert.equal(error.details, undefined)
    assert.deepEqual(error.body, body)
    return true
  })
})

test('els missatges del servidor tenen prioritat i el body JSON queda accessible', async () => {
  for (const body of [
    { error: 'forbidden', message: 'Access denied', details: {} },
    { error: 'forbidden', message: '', details: {} },
  ]) {
    fetchMock.mock.mockImplementation(async () => Response.json(body, { status: 403 }))
    await assert.rejects(get('/api/submissions'), (error) => {
      assert.equal(error.code, 'forbidden')
      assert.equal(error.message, body.message || 'No tens permís per fer aquesta operació')
      assert.deepEqual(error.details, {})
      assert.deepEqual(error.body, body)
      return error instanceof ApiError && error.status === 403
    })
  }
})

test('un error HTTP conserva el status amb text, HTML o JSON malformat', async () => {
  for (const body of ['unavailable', '<html>Error</html>', '{invalid']) {
    fetchMock.mock.mockImplementation(async () => new Response(body, {
      status: 503, statusText: 'Service Unavailable',
    }))
    await assert.rejects(get('/api/submissions'), (error) => {
      assert.equal(error.message, 'Service Unavailable')
      assert.equal(error.body, undefined)
      return error instanceof ApiError && error.status === 503
    })
  }
})

test('els errors amb JSON null o llista conserven el body i un missatge de reserva', async () => {
  for (const body of [null, ['Title cannot be blank']]) {
    fetchMock.mock.mockImplementation(async () => Response.json(body, { status: 422 }))
    await assert.rejects(get('/api/submissions'), (error) => {
      assert.equal(error.status, 422)
      assert.match(error.message, /dades/)
      assert.deepEqual(error.body, body)
      return error instanceof ApiError
    })
  }
})

test('una resposta correcta amb JSON malformat propaga SyntaxError', async () => {
  fetchMock.mock.mockImplementation(async () => new Response('{invalid'))
  await assert.rejects(get('/api/submissions'), SyntaxError)
})

test('els errors de xarxa i cancel·lació conserven l’excepció original', async () => {
  for (const error of [new TypeError('Failed to fetch'), new DOMException('Aborted', 'AbortError')]) {
    fetchMock.mock.mockImplementation(async () => { throw error })
    await assert.rejects(get('/api/submissions'), (received) => received === error)
  }
})

test('isNotFound només és cert per a un ApiError 404', () => {
  assert.equal(isNotFound(new ApiError(404, 'Submission not found')), true)
  assert.equal(isNotFound(new ApiError(400, 'Bad request')), false)
  assert.equal(isNotFound(new ApiError(500, 'Internal Server Error')), false)
  assert.equal(isNotFound(new TypeError('Failed to fetch')), false)
  assert.equal(isNotFound(Object.assign(new Error('Not found'), { status: 404 })), false)
  assert.equal(isNotFound(null), false)
})
