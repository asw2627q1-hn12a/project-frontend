import assert from 'node:assert/strict'
import { afterEach, beforeEach, mock, test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { get, setApiKey } from '../api/apiClient.js'
import { useCurrentUser } from '../hooks/useCurrentUser.js'
import { CurrentUserProvider } from './CurrentUserProvider.jsx'

const users = [
  { id: 11, username: 'pg', apiKey: 'test-pg-key' },
  { id: 22, username: 'dhh', apiKey: 'test-dhh-key' },
  { id: 33, username: 'matz', apiKey: 'test-matz-key' },
]

let storageDescriptor
let setItem
let fetchMock

beforeEach(() => {
  storageDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  setItem = mock.fn()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { setItem },
  })
  setApiKey(users[0].apiKey)
  fetchMock = mock.method(globalThis, 'fetch', async () => Response.json([]))
})

afterEach(() => {
  setApiKey(null)
  mock.restoreAll()
  if (storageDescriptor) Object.defineProperty(globalThis, 'localStorage', storageDescriptor)
  else delete globalThis.localStorage
})

function readContext() {
  let context

  function CaptureContext() {
    context = useCurrentUser()
    return null
  }

  renderToStaticMarkup(
    <CurrentUserProvider initialUser={users[0]} users={users}>
      <CaptureContext />
    </CurrentUserProvider>,
  )

  return context
}

test('selectUser converteix l’ID string, actualitza la clau i desa l’ID com a text', async () => {
  const { selectUser } = readContext()
  selectUser('22')

  assert.deepEqual(setItem.mock.calls[0].arguments, ['hn.currentUserId', '22'])
  await get('/api/submissions')
  assert.equal(fetchMock.mock.calls[0].arguments[1].headers.get('X-API-Key'), 'test-dhh-key')
})

test('selectUser ignora IDs invàlids i el de l’usuari actual', async () => {
  const { selectUser } = readContext()
  for (const id of ['11', 'pg', '999', '', '-1', '22.5']) selectUser(id)

  assert.equal(setItem.mock.callCount(), 0)
  await get('/api/submissions')
  assert.equal(fetchMock.mock.calls[0].arguments[1].headers.get('X-API-Key'), 'test-pg-key')
})

test('una fallada en persistir no impedeix actualitzar la clau', async () => {
  setItem.mock.mockImplementation(() => { throw new Error('Storage no disponible') })
  const { selectUser } = readContext()
  assert.doesNotThrow(() => selectUser('33'))

  await get('/api/submissions')
  assert.equal(fetchMock.mock.calls[0].arguments[1].headers.get('X-API-Key'), 'test-matz-key')
})
