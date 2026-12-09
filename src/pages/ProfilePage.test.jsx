import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { CurrentUserContext } from '../context/CurrentUserContext.js'
import { ProfileDetail, saveProfile } from './ProfilePage.jsx'

const pg = { id: 11, username: 'pg' }
const dhh = { id: 22, username: 'dhh' }

const profile = {
  id: 11,
  username: 'pg',
  created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  karma: 42,
  about: 'Student at FIB.\nI like Ruby.',
  email: 'pg@example.com',
  avatar_url: 'https://example.com/avatar.png',
  banner_url: 'https://example.com/banner.svg',
}

function render(user, currentUser) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <CurrentUserContext.Provider value={{ currentUser, users: [pg, dhh], selectUser() {} }}>
        <ProfileDetail user={user} />
      </CurrentUserContext.Provider>
    </MemoryRouter>,
  )
}

test('el perfil mostra username, created, karma i about', () => {
  const html = render(profile, dhh)

  assert.ok(html.includes('<dt>user</dt><dd>pg</dd>'))
  assert.match(html, /<dt>created<\/dt><dd><time dateTime="[^"]+" title="[^"]+">3 days ago<\/time><\/dd>/)
  assert.ok(html.includes('<dt>karma</dt><dd>42</dd>'))
  assert.ok(html.includes('<dd class="profile-about">Student at FIB.\nI like Ruby.</dd>'))
})

test('l’email només es mostra si l’usuari del selector és el del perfil', () => {
  assert.ok(render(profile, pg).includes('<dt>email</dt><dd>pg@example.com</dd>'))
  // Encara que l'API l'enviés, un altre usuari no el veu.
  assert.ok(!render(profile, dhh).includes('pg@example.com'))
})

test('un about buit (null) no trenca el perfil', () => {
  assert.ok(render({ ...profile, about: null }, dhh).includes('<dd class="profile-about"></dd>'))
})

test('el perfil mostra l’avatar i el banner (US121)', () => {
  const html = render(profile, dhh)

  assert.ok(html.includes('src="https://example.com/avatar.png"'))
  assert.ok(html.includes('src="https://example.com/banner.svg"'))
})

test('el propietari veu el formulari amb l’about i l’email actuals', () => {
  const html = render(profile, pg)

  assert.match(html, /<form class="profile-form" noValidate="" aria-busy="false">/)
  assert.match(html, /<textarea id="[^"]+" name="about" rows="5" aria-invalid="false">Student at FIB.\nI like Ruby.<\/textarea>/)
  assert.match(html, /<input id="[^"]+" type="email" aria-invalid="false" name="email" value="pg@example.com"\/>/)
  assert.ok(html.includes('<button type="submit" class="profile-form-submit">Save</button>'))
  assert.ok(!html.includes('role="alert"'))
})

test('el formulari associa cada label al seu camp', () => {
  const html = render(profile, pg)

  for (const name of ['about', 'email']) {
    const id = html.match(new RegExp(`<(?:textarea|input) id="([^"]+)"[^>]* name="${name}"`))[1]
    assert.ok(html.includes(`<label for="${id}">`), name)
  }
})

test('un perfil sense email mostra el camp buit, sense fila d’email ni error', () => {
  const html = render({ ...profile, email: null }, pg)

  assert.match(html, /<input id="[^"]+" type="email" aria-invalid="false" name="email" value=""\/>/)
  assert.ok(!html.includes('<dt>email</dt>'))
  assert.ok(!html.includes('profile-form-error'))
})

test('es pot desar amb l’email buit: s’envia a l’API sense bloquejar-ho', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => Response.json({ ...profile, about: 'Nou', email: '' }))
  const updated = []
  const errors = []
  const messages = []

  await saveProfile({
    userId: 11,
    about: ' Nou ',
    email: '',
    onUpdated: (user) => updated.push(user),
    setErrors: (value) => errors.push(value),
    setMessage: (value) => messages.push(value),
    setIsSubmitting() {},
  })

  const [url, options] = fetchMock.mock.calls[0].arguments
  assert.equal(url, '/api/users/11')
  assert.equal(options.method, 'PATCH')
  assert.deepEqual(JSON.parse(options.body), { about: 'Nou', email: '' })
  assert.equal(updated[0].email, '')
  assert.deepEqual(errors, [{}])
  assert.equal(messages.at(-1), 'Profile updated.')
})

test('un 422 de l’email es mostra al costat del camp', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json(
    { error: 'validation_failed', message: 'Validation failed', details: { email: ['is invalid'] } },
    { status: 422 },
  ))
  const errors = []

  await saveProfile({
    userId: 11, about: '', email: 'hola', onUpdated() {},
    setErrors: (value) => errors.push(value), setMessage() {}, setIsSubmitting() {},
  })

  assert.deepEqual(errors.at(-1), { email: 'Email is invalid.' })
})

test('un about null deixa el camp buit i un altre usuari no veu el formulari', () => {
  assert.match(render({ ...profile, about: null }, pg), /name="about" rows="5" aria-invalid="false"><\/textarea>/)
  assert.ok(!render(profile, dhh).includes('<form'))
})
