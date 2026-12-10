import assert from 'node:assert/strict'
import { after, afterEach, before, mock, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { createServer } from 'vite'

let server
let SubmissionDetail
let SubmissionDetailRow
let CurrentUserContext
let handleHideClick

const submission = {
  id: 7, title: 'Post', text: 'Submission body', author: { id: 11, username: 'author' }, points: 1,
  comments_count: 0, comments: [], created_at: '2026-11-15T09:12:00.000Z',
  voted: false, hidden: false, favorited: false,
}

before(async () => {
  server = await createServer({
    configFile: false,
    root: fileURLToPath(new URL('../../', import.meta.url)),
    server: { middlewareMode: true, hmr: false, watch: null },
    oxc: { jsx: { runtime: 'automatic' } },
    optimizeDeps: { noDiscovery: true },
  })
  ;({ SubmissionDetail, SubmissionDetailRow } = await server.ssrLoadModule('/src/pages/SubmissionPage.jsx'))
  ;({ CurrentUserContext } = await server.ssrLoadModule('/src/context/CurrentUserContext.js'))
  ;({ handleHideClick } = await server.ssrLoadModule('/src/components/HideButton.jsx'))
})

after(async () => { await server?.close() })
afterEach(() => mock.restoreAll())

function render(element, userId = 22) {
  return renderToStaticMarkup(createElement(MemoryRouter, null,
    createElement(CurrentUserContext.Provider, { value: { currentUser: { id: userId } } }, element)))
}

function renderRow(hidden, onHiddenChange) {
  return render(createElement(SubmissionDetailRow, { submission, hidden, onHiddenChange }))
}

// La fila no té hooks: llegim les props públiques de l'acció per provar el cablejat real.
function hideAction(hidden, onHiddenChange) {
  return SubmissionDetailRow({ submission, hidden, onHiddenChange }).props.actions
}

test('editar i esborrar una submission només s’ofereix a l’autor seleccionat', () => {
  const author = render(createElement(SubmissionDetail, { submission }), 11)
  assert.match(author, /href="\/submissions\/7\/edit"/)
  assert.match(author, />Delete post<\/button>/)
  const other = render(createElement(SubmissionDetail, { submission }), 22)
  assert.doesNotMatch(other, /href="\/submissions\/7\/edit"/)
  assert.doesNotMatch(other, />Delete post<\/button>/)
})

test('el detall votat mostra unvote al subtext juntament amb favorit i hide', () => {
  const html = render(createElement(SubmissionDetailRow, { submission: { ...submission, voted: true }, hidden: false, onHiddenChange() {} }))
  assert.match(html, /class="vote-button is-voted"[^>]*aria-hidden="true" tabindex="-1"/)
  assert.match(html, /class="submission-meta".*<button class="unvote-button"[^>]*>unvote<\/button>/)
  assert.match(html, /class="favorite-button"/)
  assert.match(html, /class="hide-button"[^>]*>hide<\/button>/)
})

for (const hidden of [false, true]) {
  test(`el detall inicialitza ${hidden ? 'unhide' : 'hide'} amb submission.hidden`, () => {
    for (const userId of [11, 22]) {
      const html = render(createElement(SubmissionDetail, { submission: { ...submission, hidden } }), userId)
      assert.match(html, new RegExp(`\\|</span><span class="hide-control"><button class="hide-button"[^>]*>${hidden ? 'unhide' : 'hide'}</button>`))
      assert.match(html, /class="submission-row submission-detail-row"/)
      assert.ok(html.includes('Post'))
      assert.ok(html.includes('Submission body'))
      assert.ok(!html.includes('Loading…'))
    }
  })
}

test('la fila del detall alterna hide i unhide sense GET ni eliminar la submission', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async (_url, { method }) => method === 'POST'
    ? Response.json({ id: 7, points: 1, hidden: true }, { status: 201 })
    : new Response(null, { status: 204 }))
  let hidden = submission.hidden
  const states = []
  const onHiddenChange = (value) => { hidden = value; states.push(value) }
  const setError = mock.fn()

  for (const expected of [true, false]) {
    const action = hideAction(hidden, onHiddenChange)
    await handleHideClick({ ...action.props, setPending() {}, setError })

    assert.equal(hidden, expected)
    const html = renderRow(hidden, onHiddenChange)
    assert.match(html, new RegExp(`class="hide-button"[^>]*>${expected ? 'unhide' : 'hide'}</button>`))
    assert.ok(html.includes('Post'))
    assert.ok(!html.includes('Loading…'))
  }

  assert.deepEqual(states, [true, false])
  assert.deepEqual(setError.mock.calls.map(({ arguments: args }) => args[0]), ['', ''])
  assert.deepEqual(fetchMock.mock.calls.map(({ arguments: [url, options] }) => [url, options.method]), [
    ['/api/submissions/7/hide', 'POST'],
    ['/api/submissions/7/hide', 'DELETE'],
  ])
})

for (const initialHidden of [false, true]) {
  test(`un 409 en ${initialHidden ? 'unhide' : 'hide'} sincronitza l’estat del detall`, async () => {
    const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json({ error: 'conflict' }, { status: 409 }))
    let hidden = initialHidden
    let error = ''
    const action = hideAction(hidden, (value) => { hidden = value })

    await handleHideClick({ ...action.props, setPending() {}, setError: (value) => { error = value } })

    assert.equal(hidden, !initialHidden)
    assert.equal(error, '')
    assert.equal(fetchMock.mock.callCount(), 1)
    assert.match(renderRow(hidden, () => {}), new RegExp(`class="hide-button"[^>]*>${hidden ? 'unhide' : 'hide'}</button>`))
  })

  for (const [failure, message] of [
    [401, "The demo user's API key is not valid."],
    [403, 'Could not complete the action. Try again.'],
    ['network', 'Could not complete the action. Try again.'],
  ]) {
    test(`${failure} en ${initialHidden ? 'unhide' : 'hide'} conserva l’estat del detall`, async () => {
      mock.method(globalThis, 'fetch', async () => {
        if (failure === 'network') throw new TypeError('Failed to fetch')
        return Response.json({ error: 'test_error' }, { status: failure })
      })
      const onHiddenChange = mock.fn()
      const action = hideAction(initialHidden, onHiddenChange)
      let error = ''

      await handleHideClick({ ...action.props, setPending() {}, setError: (value) => { error = value } })

      assert.equal(error, message)
      assert.equal(onHiddenChange.mock.callCount(), 0)
    })
  }
}

test('en remuntar el detall amb un altre usuari s’utilitza el seu hidden', () => {
  const firstUser = render(createElement(SubmissionDetail, { submission: { ...submission, hidden: true } }), 11)
  const secondUser = render(createElement(SubmissionDetail, { submission: { ...submission, hidden: false } }), 22)

  assert.match(firstUser, /class="hide-button"[^>]*>unhide<\/button>/)
  assert.match(secondUser, /class="hide-button"[^>]*>hide<\/button>/)
})
