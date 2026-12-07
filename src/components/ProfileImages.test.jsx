import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { ApiError } from '../api/apiClient.js'
import { CurrentUserContext } from '../context/CurrentUserContext.js'
import ProfileImages, { changeImage, imageErrorMessage } from './ProfileImages.jsx'

const pg = { id: 11, username: 'pg' }
const dhh = { id: 22, username: 'dhh' }
const profile = {
  id: 11,
  username: 'pg',
  avatar_url: 'http://api.test/avatar.png',
  banner_url: 'http://api.test/banner.png',
}

afterEach(() => {
  mock.restoreAll()
})

function render(currentUser) {
  return renderToStaticMarkup(
    <CurrentUserContext.Provider value={{ currentUser, users: [pg, dhh], selectUser() {} }}>
      <ProfileImages user={profile} onUserChange={() => {}} />
    </CurrentUserContext.Provider>,
  )
}

test('el propietari veu el banner, l’avatar i els controls per canviar-los', () => {
  const html = render(pg)

  assert.match(html, /src="http:\/\/api.test\/banner.png"/)
  assert.match(html, /src="http:\/\/api.test\/avatar.png"/)
  assert.match(html, /Change banner/)
  assert.match(html, /Change avatar/)
  assert.match(html, /Remove banner/)
  assert.match(html, /Remove avatar/)
  assert.equal(html.match(/<input type="file"/g).length, 2)
})

test('un altre usuari veu les imatges però cap control', () => {
  const html = render(dhh)

  assert.match(html, /alt="pg&#x27;s banner"/)
  assert.match(html, /alt="pg&#x27;s avatar"/)
  assert.doesNotMatch(html, /<form/)
})

test('changeImage puja la imatge i passa el perfil actualitzat a onUserChange', async () => {
  const updated = { ...profile, avatar_url: 'http://api.test/new.png' }
  const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json(updated))
  const file = new File(['png'], 'new.png', { type: 'image/png' })
  let changedUser
  let pending = false

  await changeImage({
    userId: 11, kind: 'avatar', file,
    onUserChange: (user) => { changedUser = user },
    setPending: (value) => { pending = value }, setError() {},
  })

  const [url, options] = fetchMock.mock.calls[0].arguments
  assert.equal(url, '/api/users/11/avatar')
  assert.equal(options.method, 'PUT')
  assert.equal(options.body.get('image').name, 'new.png')
  assert.deepEqual(changedUser, updated)
  assert.equal(pending, false)
})

test('changeImage sense fitxer elimina la imatge amb DELETE', async () => {
  const fetchMock = mock.method(globalThis, 'fetch', async () => Response.json(profile))
  let changedUser

  await changeImage({
    userId: 11, kind: 'banner', file: null,
    onUserChange: (user) => { changedUser = user }, setPending() {}, setError() {},
  })

  const [url, options] = fetchMock.mock.calls[0].arguments
  assert.equal(url, '/api/users/11/banner')
  assert.equal(options.method, 'DELETE')
  assert.deepEqual(changedUser, profile)
})

test('un 422 mostra el motiu de details del camp i no crida onUserChange', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json({
    error: 'validation_failed',
    message: 'Validation failed',
    details: { avatar: ['must be a PNG, JPEG, GIF or WebP image'] },
  }, { status: 422 }))
  let changes = 0
  let error = ''

  await changeImage({
    userId: 11, kind: 'avatar', file: new File(['text'], 'notes.txt', { type: 'text/plain' }),
    onUserChange: () => { changes++ }, setPending() {}, setError: (value) => { error = value },
  })

  assert.equal(changes, 0)
  assert.equal(error, 'Avatar must be a PNG, JPEG, GIF or WebP image.')
})

test('imageErrorMessage tradueix la resta d’errors', () => {
  assert.equal(imageErrorMessage(new TypeError('fetch failed'), 'avatar'), 'Could not connect to the server. Try again.')
  assert.equal(imageErrorMessage(new ApiError(403, 'Forbidden'), 'banner'), 'You can only change your own banner.')
  assert.equal(imageErrorMessage(new ApiError(422, 'Validation failed', {}), 'banner'), 'The banner is not a valid image.')
  assert.equal(imageErrorMessage(new ApiError(503, 'Service Unavailable'), 'avatar'), 'The server is not responding. Try again in a moment.')
})
