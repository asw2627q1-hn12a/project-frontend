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
  assert.equal(error, false)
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

test('si falla el clic mostra l’error i deixa l’estat sense canvis', async () => {
  mock.method(globalThis, 'fetch', async () => new Response(null, { status: 409 }))
  const states = []
  let error = false
  await handleVoteClick({
    resourceType: 'comment', resourceId: 8, voted: false, points: 1,
    onVoteStateChange: (state) => states.push(state), setPending() {},
    setError: (value) => { error = value },
  })
  assert.deepEqual(states, [])
  assert.equal(error, true)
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
