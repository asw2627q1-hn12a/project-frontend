import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { setApiKey } from './apiClient.js'
import { hideSubmission, unhideSubmission } from './hide.js'

afterEach(() => {
  setApiKey(null)
  mock.restoreAll()
})

test('hideSubmission crea el hide i retorna l’estat indicat per l’API', async () => {
  setApiKey('test-api-key')
  const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json(
    { id: 7, points: 12, hidden: true }, { status: 201 },
  ))

  assert.deepEqual(await hideSubmission(7), { id: 7, points: 12, hidden: true })
  const [url, options] = fetchMock.mock.calls[0].arguments
  assert.equal(url, '/api/submissions/7/hide')
  assert.equal(options.method, 'POST')
  assert.equal(options.headers.get('X-API-Key'), 'test-api-key')
})

test('unhideSubmission elimina el hide i accepta el 204', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }))

  assert.equal(await unhideSubmission(7), undefined)
  const [url, options] = fetchMock.mock.calls[0].arguments
  assert.equal(url, '/api/submissions/7/hide')
  assert.equal(options.method, 'DELETE')
})
