import assert from 'node:assert/strict'
import { afterEach, beforeEach, mock, test } from 'node:test'
import { setApiKey } from './apiClient.js'
import { updateUser, userPath } from './users.js'

let fetchMock

beforeEach(() => {
  setApiKey('test-api-key')
  fetchMock = mock.method(globalThis, 'fetch', async () => Response.json({ id: 7, about: 'Hi', email: 'a@b.com' }))
})

afterEach(() => {
  setApiKey(null)
  mock.restoreAll()
})

test('userPath construeix la ruta del perfil', () => {
  assert.equal(userPath(7), '/api/users/7')
})

test('updateUser envia PATCH amb about i email en JSON i retorna el perfil', async () => {
  assert.deepEqual(await updateUser(7, { about: 'Hi', email: 'a@b.com' }), { id: 7, about: 'Hi', email: 'a@b.com' })
  const [url, options] = fetchMock.mock.calls.at(-1).arguments
  assert.equal(url, '/api/users/7')
  assert.equal(options.method, 'PATCH')
  assert.equal(options.headers.get('X-API-Key'), 'test-api-key')
  assert.equal(options.headers.get('Content-Type'), 'application/json')
  assert.deepEqual(JSON.parse(options.body), { about: 'Hi', email: 'a@b.com' })
})

test('el 422 arriba com a ApiError amb els details de cada camp', async () => {
  fetchMock.mock.mockImplementation(async () => Response.json(
    { error: 'validation_failed', message: 'Validation failed', details: { email: ['is invalid'] } },
    { status: 422 },
  ))
  await assert.rejects(updateUser(7, { about: '', email: 'x' }), (error) => error.status === 422 && error.details.email[0] === 'is invalid')
})
