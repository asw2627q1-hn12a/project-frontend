import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import App from './App.jsx'
import { CurrentUserContext } from './context/CurrentUserContext.js'

const users = [
  { id: 11, username: 'pg', apiKey: 'test-pg-key' },
  { id: 22, username: 'dhh', apiKey: 'test-dhh-key' },
  { id: 33, username: 'matz', apiKey: 'test-matz-key' },
]

function renderAt(path, currentUser = users[0]) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <CurrentUserContext.Provider value={{ currentUser, users, selectUser() {} }}>
        <App />
      </CurrentUserContext.Provider>
    </MemoryRouter>,
  )
}

test('l’espai account mostra el selector i l’enllaç Profile de l’usuari actiu', () => {
  for (const currentUser of users) {
    const html = renderAt('/', currentUser)

    assert.match(html, /class="sidebar-account"><div class="account-controls">/)
    assert.ok(html.includes('id="current-user"'))
    assert.ok(html.includes(`href="/users/${currentUser.id}">Profile de ${currentUser.username}</a>`))
    assert.match(html, /href="\/" aria-current="page"/)
    for (const user of users) assert.ok(!html.includes(user.apiKey))
  }
})

test('/submit mostra el formulari de publicació i el marca al menú', () => {
  const html = renderAt('/submit')

  assert.match(html, /href="\/submit" aria-current="page"/)
  assert.doesNotMatch(html, /href="\/" aria-current="page"/)
  assert.ok(html.includes('<form'))
})

test('una ruta desconeguda mostra la pàgina 404 dins del layout', () => {
  const html = renderAt('/no-existeix')

  assert.ok(html.includes('Page not found'))
  assert.ok(html.includes('class="sidebar-account"'))
})