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

test('el vot mostra la fletxa i unvote conserva el seu espai quan ja s’ha votat', () => {
  assert.match(render({}), /aria-label="Vote" aria-pressed="false"/)
  assert.doesNotMatch(render({}), /unvote-button/)
  const voted = render({ voted: true })
  assert.match(voted, /class="vote-button is-voted"[^>]*aria-hidden="true" tabindex="-1"/)
  assert.match(voted, /<button class="unvote-button" type="button" aria-disabled="false">unvote<\/button>/)
})

test('oculta el botó per l’autor actual', () => {
  assert.equal(render({ author: currentUser }), '')
  assert.equal(render({ author: currentUser, voted: true }), '')
  assert.equal(render({ author: currentUser, renderControls: ({ vote, unvote }) => <article>{vote}{unvote}Own post</article> }), '<article>Own post</article>')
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

  assert.deepEqual(states, [{ voted: true, points: 4 }, { voted: true, points: 15 }])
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

test('una resposta sense punts conserva el recompte optimista en votar', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ voted: true }, { status: 201 }))
  const states = []
  await handleVoteClick({
    resourceType: 'submission', resourceId: 7, voted: false, points: 3,
    onVoteStateChange: (state) => states.push(state), setPending() {}, setError() {},
  })
  assert.deepEqual(states, [{ voted: true, points: 4 }])
})

test('unvote accepta el recompte del servidor encara que sigui zero', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ points: 0 }))
  const states = []
  await handleVoteClick({
    resourceType: 'submission', resourceId: 7, voted: true, points: 4,
    onVoteStateChange: (state) => states.push(state), setPending() {}, setError() {},
  })
  assert.deepEqual(states, [{ voted: false, points: 3 }, { voted: false, points: 0 }])
})

for (const voted of [false, true]) {
  test(`el clic actualitza a l’instant i manté pending en ${voted ? 'unvote' : 'vote'}`, async () => {
    let resolveResponse
    mock.method(globalThis, 'fetch', () => new Promise((resolve) => { resolveResponse = resolve }))
    let pending = false
    const states = []
    const request = handleVoteClick({
      resourceType: 'comment', resourceId: 8, voted, points: 5,
      onVoteStateChange: (state) => states.push(state),
      setPending: (value) => { pending = value }, setError() {},
    })

    assert.equal(pending, true)
    assert.deepEqual(states, [{ voted: !voted, points: voted ? 4 : 6 }])
    resolveResponse(Response.json({ id: 8, points: 12 }, { status: 200 }))
    await request
    assert.equal(pending, false)
    assert.deepEqual(states.at(-1), { voted: !voted, points: 12 })
  })
}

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
    assert.deepEqual(states, [{ voted: true, points: 4 }, { voted: false, points: 3 }])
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
  assert.deepEqual(states, [{ voted: true, points: 4 }, { voted: true, points: 18 }])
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
  assert.deepEqual(states, [{ voted: false, points: 3 }, { voted: false, points: 6 }])
  assert.equal(error, '')
  assert.equal(fetchMock.mock.calls.length, 2)
  assert.equal(fetchMock.mock.calls[1].arguments[0], '/api/comments/8')
  assert.equal(fetchMock.mock.calls[1].arguments[1].method, 'GET')
})

for (const voted of [false, true]) {
  test(`si falla el GET del 409 en ${voted ? 'unvote' : 'vote'}, reverteix i mostra error`, async () => {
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
      resourceType: 'submission', resourceId: 7, voted, points: 3,
      onVoteStateChange: (state) => states.push(state), setPending() {},
      setError: (value) => { error = value },
    })
    assert.deepEqual(states, [{ voted: !voted, points: voted ? 2 : 4 }, { voted, points: 3 }])
    assert.equal(error, 'Could not complete the action. Try again.')
  })
}

for (const resourceType of ['submission', 'comment']) {
  for (const voted of [false, true]) {
    for (const failure of [403, 'network']) {
      test(`${resourceType} ${voted ? 'unvote' : 'vote'}: ${failure} reverteix punts i vot`, async () => {
        const fetchMock = mock.method(globalThis, 'fetch', async () => {
          if (failure === 'network') throw new TypeError('Failed to fetch')
          return Response.json({ error: 'forbidden' }, { status: failure })
        })
        const states = []
        let error = ''
        const pending = []
        await handleVoteClick({
          resourceType, resourceId: 7, voted, points: 3,
          onVoteStateChange: (state) => states.push(state),
          setPending: (value) => pending.push(value), setError: (value) => { error = value },
        })
        assert.deepEqual(states, [{ voted: !voted, points: voted ? 2 : 4 }, { voted, points: 3 }])
        const message = failure === 403 && !voted
          ? (resourceType === 'submission' ? "You can't vote for your own post." : "You can't vote for your own or a deleted comment.")
          : 'Could not complete the action. Try again.'
        assert.equal(error, message)
        assert.deepEqual(pending, [true, false])
        assert.equal(fetchMock.mock.callCount(), 1)
        assert.equal(fetchMock.mock.calls[0].arguments[1].method, voted ? 'DELETE' : 'POST')
      })
    }
  }
}

test('la fila adaptable connecta el control i manté el contracte de SubmissionRow', () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <CurrentUserContext.Provider value={{ currentUser, users: [currentUser, otherUser], selectUser() {} }}>
        <VotableSubmissionRow
          rank={2}
          className="submission-detail-row"
          favorite={<button type="button">Custom favorite</button>}
          actions={<button type="button">Custom action</button>}
          submission={{
            id: 7, title: 'Post', url: null, domain: null, points: 3, comments_count: 0,
            created_at: new Date().toISOString(), author: otherUser, voted: false,
          }}
        />
      </CurrentUserContext.Provider>
    </MemoryRouter>,
  )
  assert.match(html, /class="submission-vote"><span class="vote-control"><button/)
  assert.match(html, /class="submission-row submission-detail-row"/)
  assert.match(html, /class="submission-rank">2\.<\/span>/)
  assert.ok(html.includes('>Custom favorite</button></h2>'))
  assert.ok(html.includes('|</span><button type="button">Custom action</button>'))
  assert.doesNotMatch(html, /class="favorite-button"/)
  assert.ok(html.includes('3 points'))
})
