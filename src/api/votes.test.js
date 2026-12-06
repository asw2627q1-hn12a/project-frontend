import assert from 'node:assert/strict'
import { afterEach, beforeEach, mock, test } from 'node:test'
import { setApiKey } from './apiClient.js'
import { unvoteComment, unvoteSubmission, voteComment, voteSubmission } from './votes.js'

let fetchMock

beforeEach(() => {
  setApiKey('test-api-key')
  fetchMock = mock.method(globalThis, 'fetch', async () => Response.json({ id: 7, points: 2, voted: true }, { status: 201 }))
})

afterEach(() => {
  setApiKey(null)
  mock.restoreAll()
})

test('vote helpers envien POST al recurs i retornen l’estat de vot', async () => {
  for (const [vote, path] of [[voteSubmission, '/api/submissions/7/vote'], [voteComment, '/api/comments/8/vote']]) {
    assert.deepEqual(await vote(path.includes('submissions') ? 7 : 8), { id: 7, points: 2, voted: true })
    const [url, options] = fetchMock.mock.calls.at(-1).arguments
    assert.equal(url, path)
    assert.equal(options.method, 'POST')
    assert.equal(options.headers.get('X-API-Key'), 'test-api-key')
    assert.equal(options.body, undefined)
  }
})

test('unvote helpers envien DELETE i retornen la resposta 204 buida', async () => {
  fetchMock.mock.mockImplementation(async () => new Response(null, { status: 204 }))
  for (const [unvote, path] of [[unvoteSubmission, '/api/submissions/7/vote'], [unvoteComment, '/api/comments/8/vote']]) {
    assert.equal(await unvote(path.includes('submissions') ? 7 : 8), undefined)
    const [url, options] = fetchMock.mock.calls.at(-1).arguments
    assert.equal(url, path)
    assert.equal(options.method, 'DELETE')
    assert.equal(options.headers.get('X-API-Key'), 'test-api-key')
  }
})

test('els errors HTTP dels vots es propaguen des del client API', async () => {
  fetchMock.mock.mockImplementation(async () => Response.json({ error: 'conflict' }, { status: 409 }))
  await assert.rejects(voteSubmission(7), (error) => error.status === 409)
})
