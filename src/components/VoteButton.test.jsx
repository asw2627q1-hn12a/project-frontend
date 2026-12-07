import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { setApiKey } from '../api/apiClient.js'
import { CurrentUserContext } from '../context/CurrentUserContext.js'
import VoteButton, { handleVoteClick } from './VoteButton.jsx'
import VotableSubmissionRow from './VotableSubmissionRow.jsx'

const currentUser = { id: 11, username: 'pg' }
const otherUser = { id: 22, username: 'dhh' }

afterEach(() => {
  setApiKey(null)
  mock.restoreAll()
})

function render(buttonProps, user = currentUser) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <CurrentUserContext.Provider value={{ currentUser: user, users: [currentUser, otherUser], selectUser() {} }}>
        <VoteButton resourceType="submission" resourceId={7} points={3} voted={false} author={otherUser} {...buttonProps} />
      </CurrentUserContext.Provider>
    </MemoryRouter>,
  )
}

test('el botó mostra el punt i l’estat accessible segons si ja s’ha votat', () => {
  assert.match(render({}), /aria-label="Vote" aria-pressed="false"/)
  assert.match(render({ voted: true }), /aria-label="Remove vote" aria-pressed="true"/)
})

test('oculta el botó per l’autor actual', () => {
  assert.equal(render({ author: currentUser }), '')
})

test('el botó de vot no falla si l’autor del comentari és null', () => {
  assert.match(render({ author: null, resourceType: 'comment' }), /class="vote-button"/)
})

test('el clic per votar actualitza els punts retornats per l’API', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json({ id: 7, points: 15, voted: true }, { status: 201 }))
  const states = []
  let pending = false
  let error = false

  await handleVoteClick({
    resourceType: 'submission', resourceId: 7, voted: false, points: 3,
    onVoteStateChange: (state) => states.push(state),
    setPending: (value) => { pending = value }, setError: (value) => { error = value },
  })

  assert.deepEqual(states, [{ voted: true, points: 15 }])
  assert.equal(pending, false)
  assert.equal(error, '')
  assert.equal(fetchMock.mock.calls[0].arguments[1].method, 'POST')
})

test('el clic per treure el vot resta un punt', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }))
  const states = []
  await handleVoteClick({
    resourceType: 'submission', resourceId: 7, voted: true, points: 4,
    onVoteStateChange: (state) => states.push(state), setPending() {}, setError() {},
  })
  assert.deepEqual(states, [{ voted: false, points: 3 }])
  assert.equal(fetchMock.mock.calls[0].arguments[1].method, 'DELETE')
})

test('el clic desactiva el botó mentre la petició espera', async () => {
  let resolveResponse
  mock.method(globalThis, 'fetch', () => new Promise((resolve) => { resolveResponse = resolve }))
  let pending = false
  const request = handleVoteClick({
    resourceType: 'comment', resourceId: 8, voted: false, points: 1,
    setPending: (value) => { pending = value }, setError() {},
  })

  assert.equal(pending, true)
  assert.match(render({ author: otherUser, voted: false }), /aria-pressed="false"/)
  resolveResponse(Response.json({ id: 8, points: 2, voted: true }, { status: 201 }))
  await request
  assert.equal(pending, false)
})

for (const [status, message] of [
  [401, "The demo user's API key is not valid."],
  [403, "You can't vote for your own post."],
  [404, 'This post no longer exists.'],
]) {
  test(`el vot mostra el missatge adequat per a HTTP ${status}`, async () => {
    mock.method(globalThis, 'fetch', async () => Response.json({ error: 'test_error' }, { status }))
    let error = ''
    const states = []
    await handleVoteClick({
      resourceType: 'submission', resourceId: 7, voted: false, points: 3,
      onVoteStateChange: (state) => states.push(state), setPending() {},
      setError: (value) => { error = value },
    })
    assert.equal(error, message)
    assert.deepEqual(states, [])
  })
}

test('el vot de comentari mostra el missatge de comentari esborrat al 403', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ error: 'forbidden' }, { status: 403 }))
  let error = ''
  await handleVoteClick({
    resourceType: 'comment', resourceId: 8, voted: false, points: 1,
    setPending() {}, setError: (value) => { error = value },
  })
  assert.equal(error, "You can't vote for your own or a deleted comment.")
})

test('el 409 en votar consulta el GET i resincronitza els punts del servidor', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async (url) => url.endsWith('/vote')
    ? Response.json({ error: 'conflict' }, { status: 409 })
    : Response.json({ id: 7, voted: true, points: 18 }))
  const states = []
  let error = ''
  await handleVoteClick({
    resourceType: 'submission', resourceId: 7, voted: false, points: 3,
    onVoteStateChange: (state) => states.push(state), setPending() {},
    setError: (value) => { error = value },
  })
  assert.deepEqual(states, [{ voted: true, points: 18 }])
  assert.equal(error, '')
  assert.equal(fetchMock.mock.calls.length, 2)
  assert.equal(fetchMock.mock.calls[1].arguments[0], '/api/submissions/7')
  assert.equal(fetchMock.mock.calls[1].arguments[1].method, 'GET')
})

test('el 409 en treure el vot consulta el GET i resincronitza els punts del servidor', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async (url) => url.endsWith('/vote')
    ? Response.json({ error: 'conflict' }, { status: 409 })
    : Response.json({ id: 8, voted: false, points: 6 }))
  const states = []
  let error = ''
  await handleVoteClick({
    resourceType: 'comment', resourceId: 8, voted: true, points: 4,
    onVoteStateChange: (state) => states.push(state), setPending() {},
    setError: (value) => { error = value },
  })
  assert.deepEqual(states, [{ voted: false, points: 6 }])
  assert.equal(error, '')
  assert.equal(fetchMock.mock.calls.length, 2)
  assert.equal(fetchMock.mock.calls[1].arguments[0], '/api/comments/8')
  assert.equal(fetchMock.mock.calls[1].arguments[1].method, 'GET')
})

test('si falla el GET després d’un 409 mostra l’error genèric i no canvia l’estat', async () => {
  let requests = 0
  mock.method(globalThis, 'fetch', async () => {
    requests++
    return requests === 1
      ? Response.json({ error: 'conflict' }, { status: 409 })
      : Response.json({ error: 'unavailable' }, { status: 503 })
  })
  const states = []
  let error = ''
  await handleVoteClick({
    resourceType: 'submission', resourceId: 7, voted: false, points: 3,
    onVoteStateChange: (state) => states.push(state), setPending() {},
    setError: (value) => { error = value },
  })
  assert.deepEqual(states, [])
  assert.equal(error, 'Could not complete the action. Try again.')
})

test('un error de xarxa mostra el missatge genèric', async () => {
  mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch') })
  let error = ''
  await handleVoteClick({
    resourceType: 'submission', resourceId: 7, voted: false, points: 3,
    setPending() {}, setError: (value) => { error = value },
  })
  assert.equal(error, 'Could not complete the action. Try again.')
})

test('la fila adaptable connecta el control i manté el contracte de SubmissionRow', () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <CurrentUserContext.Provider value={{ currentUser, users: [currentUser, otherUser], selectUser() {} }}>
        <VotableSubmissionRow submission={{
          id: 7, title: 'Post', url: null, domain: null, points: 3, comments_count: 0,
          created_at: new Date().toISOString(), author: otherUser, voted: false,
        }} />
      </CurrentUserContext.Provider>
    </MemoryRouter>,
  )
  assert.match(html, /class="submission-vote"><span class="vote-control"><button/)
  assert.ok(html.includes('3 points'))
})
