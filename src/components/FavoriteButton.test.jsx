import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import FavoriteButton, { handleFavoriteClick } from './FavoriteButton.jsx'

afterEach(() => mock.restoreAll())

test('mostra l’estat accessible del favorit', () => {
  assert.match(renderToStaticMarkup(<FavoriteButton submission={{ id: 7, favorited: false }} />), /aria-label="Add to favorites" aria-pressed="false"/)
  assert.match(renderToStaticMarkup(<FavoriteButton submission={{ id: 7, favorited: true }} />), /aria-label="Remove from favorites" aria-pressed="true"/)
})

for (const favorited of [false, true]) {
  test(`canvia el favorit des de ${favorited}`, async () => {
    const fetchMock = mock.method(globalThis, 'fetch', async () => favorited
      ? new Response(null, { status: 204 })
      : Response.json({ id: 7, favorited: true }, { status: 201 }))
    const states = []
    const pending = []
    await handleFavoriteClick({ id: 7, favorited, setFavorited: (value) => states.push(value), setPending: (value) => pending.push(value), setError() {} })
    assert.deepEqual(states, [!favorited])
    assert.deepEqual(pending, [true, false])
    assert.equal(fetchMock.mock.calls[0].arguments[0], '/api/submissions/7/favorite')
    assert.equal(fetchMock.mock.calls[0].arguments[1].method, favorited ? 'DELETE' : 'POST')
  })
}

test('un conflicte resincronitza l’estat des del servidor', async () => {
  mock.method(globalThis, 'fetch', async (url) => url.endsWith('/favorite')
    ? Response.json({ error: 'conflict' }, { status: 409 })
    : Response.json({ id: 7, favorited: true }))
  const states = []
  await handleFavoriteClick({ id: 7, favorited: false, setFavorited: (value) => states.push(value), setPending() {}, setError() {} })
  assert.deepEqual(states, [true])
})

test('un error de xarxa conserva l’estat i mostra un missatge', async () => {
  mock.method(globalThis, 'fetch', async () => { throw new TypeError('Network error') })
  let error = ''
  const states = []
  await handleFavoriteClick({ id: 7, favorited: false, setFavorited: (value) => states.push(value), setPending() {}, setError: (value) => { error = value } })
  assert.deepEqual(states, [])
  assert.equal(error, 'Could not complete the action. Try again.')
})

test('els favorits de comentaris fan servir la ruta de comentaris', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json({ id: 8, favorited: true }, { status: 201 }))
  const states = []
  await handleFavoriteClick({ id: 8, resourceType: 'comment', favorited: false, setFavorited: (value) => states.push(value), setPending() {}, setError() {} })
  assert.equal(fetchMock.mock.calls[0].arguments[0], '/api/comments/8/favorite')
  assert.deepEqual(states, [true])
})

test('un comentari eliminat només permet retirar un favorit existent', () => {
  assert.equal(renderToStaticMarkup(<FavoriteButton resource={{ id: 8, deleted: true, favorited: false }} resourceType="comment" />), '')
  assert.match(renderToStaticMarkup(<FavoriteButton resource={{ id: 8, deleted: true, favorited: true }} resourceType="comment" />), /aria-label="Remove from favorites"/)
})

test('el 403 en afegir un comentari explica que ha estat eliminat', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({ error: 'forbidden' }, { status: 403 }))
  let error = ''
  const states = []
  await handleFavoriteClick({ id: 8, resourceType: 'comment', favorited: false, setFavorited: (value) => states.push(value), setPending() {}, setError: (value) => { error = value } })
  assert.deepEqual(states, [])
  assert.equal(error, 'Deleted comments cannot be added to favorites.')
})
