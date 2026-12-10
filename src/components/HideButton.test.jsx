import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { setApiKey } from '../api/apiClient.js'
import HideButton, { handleHideClick } from './HideButton.jsx'

afterEach(() => {
  setApiKey(null)
  mock.restoreAll()
})

function render(props) {
  return renderToStaticMarkup(
    <MemoryRouter><HideButton id={7} {...props} /></MemoryRouter>,
  )
}

test('mostra hide per a una submission visible', () => {
  assert.match(render({ hidden: false }), /class="hide-button"[^>]*>hide<\/button>/)
})

test('mostra unhide per a una submission amagada', () => {
  assert.match(render({ hidden: true }), /class="hide-button"[^>]*>unhide<\/button>/)
})

test('el clic per amagar fa POST i crida onHidden', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json({ id: 7, points: 12, hidden: true }, { status: 201 }))
  let callbacks = 0
  let pending = false
  let error = true

  await handleHideClick({
    id: 7, hidden: false, onHidden: () => { callbacks++ },
    setPending: (value) => { pending = value }, setError: (value) => { error = value },
  })

  assert.equal(fetchMock.mock.calls[0].arguments[1].method, 'POST')
  assert.equal(callbacks, 1)
  assert.equal(pending, false)
  assert.equal(error, '')
})

test('el clic per desfer hide fa DELETE i crida onUnhidden', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }))
  let callbacks = 0

  await handleHideClick({
    id: 7, hidden: true, onUnhidden: () => { callbacks++ }, setPending() {}, setError() {},
  })

  assert.equal(fetchMock.mock.calls[0].arguments[1].method, 'DELETE')
  assert.equal(callbacks, 1)
})

test('el clic manté pending actiu mentre espera la resposta', async () => {
  let resolveResponse
  mock.method(globalThis, 'fetch', () => new Promise((resolve) => { resolveResponse = resolve }))
  let pending = false
  const request = handleHideClick({
    id: 7, hidden: false, setPending: (value) => { pending = value }, setError() {},
  })

  assert.equal(pending, true)
  resolveResponse(Response.json({ id: 7, points: 12, hidden: true }, { status: 201 }))
  await request
  assert.equal(pending, false)
})

for (const [status, message] of [
  [401, "The demo user's API key is not valid."],
  [403, 'Could not complete the action. Try again.'],
  [404, 'This post no longer exists.'],
]) {
  test(`hide mostra el missatge adequat per a HTTP ${status}`, async () => {
    mock.method(globalThis, 'fetch', async () => Response.json({ error: 'test_error' }, { status }))
    let error = ''
    const onHidden = mock.fn()
    await handleHideClick({
      id: 7, hidden: false, onHidden, setPending() {}, setError: (value) => { error = value },
    })
    assert.equal(error, message)
    assert.equal(onHidden.mock.callCount(), 0)
  })
}

test('el 409 en amagar crida onHidden sense mostrar cap missatge', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ error: 'conflict' }, { status: 409 }))
  let hidden = 0
  let error = ''
  await handleHideClick({
    id: 7, hidden: false, onHidden: () => { hidden++ }, setPending() {},
    setError: (value) => { error = value },
  })
  assert.equal(hidden, 1)
  assert.equal(error, '')
})

test('el 409 en desfer hide crida onUnhidden sense mostrar cap missatge', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ error: 'conflict' }, { status: 409 }))
  let unhidden = 0
  let error = ''
  await handleHideClick({
    id: 7, hidden: true, onUnhidden: () => { unhidden++ }, setPending() {},
    setError: (value) => { error = value },
  })
  assert.equal(unhidden, 1)
  assert.equal(error, '')
})

test('un error de xarxa mostra el missatge genèric', async () => {
  mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch') })
  let error = ''
  await handleHideClick({
    id: 7, hidden: false, setPending() {}, setError: (value) => { error = value },
  })
  assert.equal(error, 'Could not complete the action. Try again.')
})
