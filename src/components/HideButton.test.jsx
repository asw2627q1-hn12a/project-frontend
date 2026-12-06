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
  assert.equal(error, false)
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

test('si falla el clic no crida callbacks i activa l’error', async () => {
  mock.method(globalThis, 'fetch', async () => new Response(null, { status: 409 }))
  let callbacks = 0
  let error = false

  await handleHideClick({
    id: 7, hidden: false,
    onHidden: () => { callbacks++ }, onUnhidden: () => { callbacks++ },
    setPending() {}, setError: (value) => { error = value },
  })

  assert.equal(callbacks, 0)
  assert.equal(error, true)
})
