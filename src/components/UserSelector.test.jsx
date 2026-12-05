import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { CurrentUserContext } from '../context/CurrentUserContext.js'
import { UserSelector } from './UserSelector.jsx'

const users = [
  { id: 11, username: 'pg', apiKey: 'test-pg-key' },
  { id: 22, username: 'dhh', apiKey: 'test-dhh-key' },
  { id: 33, username: 'matz', apiKey: 'test-matz-key' },
]

test('el selector associa el label al camp i mostra els tres IDs numèrics', () => {
  for (const currentUser of users) {
    const html = renderToStaticMarkup(
      <CurrentUserContext.Provider value={{ currentUser, users, selectUser() {} }}>
        <UserSelector />
      </CurrentUserContext.Provider>,
    )

    assert.match(html, /<label for="current-user">Usuari de demo: /)
    assert.match(html, /<select[^>]*id="current-user"/)
    assert.equal([...html.matchAll(/<option\b/g)].length, 3)
    assert.ok(html.includes(`<option value="${currentUser.id}" selected="">${currentUser.username}</option>`))
    for (const user of users) assert.ok(!html.includes(user.apiKey))
  }
})

test('useCurrentUser indica un error clar fora del Provider', () => {
  assert.throws(() => renderToStaticMarkup(<UserSelector />), /dins de CurrentUserProvider/)
})
