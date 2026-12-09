import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { setApiKey } from './apiClient.js'
import { deleteUserImage, uploadUserImage } from './userImages.js'

const user = { id: 3, username: 'pg', avatar_url: 'http://x/a.png', banner_url: 'http://x/b.png' }

afterEach(() => {
  setApiKey(null)
  mock.restoreAll()
})

test('uploadUserImage fa PUT multipart amb el camp image i retorna el perfil', async () => {
  setApiKey('test-api-key')
  const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json(user))
  const file = new File(['png'], 'avatar.png', { type: 'image/png' })

  assert.deepEqual(await uploadUserImage(3, 'avatar', file), user)
  const [url, options] = fetchMock.mock.calls[0].arguments
  assert.equal(url, '/api/users/3/avatar')
  assert.equal(options.method, 'PUT')
  assert.ok(options.body instanceof FormData)
  assert.equal(options.body.get('image').name, 'avatar.png')
  // El navegador posa el Content-Type multipart amb el boundary; no s'ha de forçar.
  assert.equal(options.headers.get('Content-Type'), null)
  assert.equal(options.headers.get('X-API-Key'), 'test-api-key')
})

test('deleteUserImage fa DELETE a la ruta del banner', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json(user))

  assert.deepEqual(await deleteUserImage(3, 'banner'), user)
  const [url, options] = fetchMock.mock.calls[0].arguments
  assert.equal(url, '/api/users/3/banner')
  assert.equal(options.method, 'DELETE')
})
