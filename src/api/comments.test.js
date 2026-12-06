import assert from 'node:assert/strict'
import { afterEach, beforeEach, mock, test } from 'node:test'
import { setApiKey } from './apiClient.js'
import { createComment, deleteComment, updateComment } from './comments.js'

const created = { id: 9, submission_id: 7, parent_id: null, body: 'Hola', replies: [] }
let fetchMock

beforeEach(() => {
  setApiKey('test-api-key')
  fetchMock = mock.method(globalThis, 'fetch', async () => Response.json(created, { status: 201 }))
})

afterEach(() => {
  setApiKey(null)
  mock.restoreAll()
})

test('createComment envia un comentari arrel amb parent_id null i retorna el creat', async () => {
  assert.deepEqual(await createComment(7, { body: 'Hola' }), created)

  const [url, options] = fetchMock.mock.calls.at(-1).arguments
  assert.equal(url, '/api/submissions/7/comments')
  assert.equal(options.method, 'POST')
  assert.equal(options.headers.get('X-API-Key'), 'test-api-key')
  assert.deepEqual(JSON.parse(options.body), { body: 'Hola', parent_id: null })
})

test('createComment envia la resposta amb el parent_id del comentari pare', async () => {
  await createComment(7, { body: 'Resposta', parentId: 5 })

  assert.deepEqual(JSON.parse(fetchMock.mock.calls.at(-1).arguments[1].body), { body: 'Resposta', parent_id: 5 })
})

test('updateComment envia PUT amb el text nou i retorna el comentari editat', async () => {
  assert.deepEqual(await updateComment(9, 'Editat'), created)

  const [url, options] = fetchMock.mock.calls.at(-1).arguments
  assert.equal(url, '/api/comments/9')
  assert.equal(options.method, 'PUT')
  assert.deepEqual(JSON.parse(options.body), { body: 'Editat' })
})

test('deleteComment envia DELETE i un 204 retorna undefined', async () => {
  fetchMock.mock.mockImplementation(async () => new Response(null, { status: 204 }))

  assert.equal(await deleteComment(9), undefined)

  const [url, options] = fetchMock.mock.calls.at(-1).arguments
  assert.equal(url, '/api/comments/9')
  assert.equal(options.method, 'DELETE')
  assert.equal(options.body, undefined)
})
