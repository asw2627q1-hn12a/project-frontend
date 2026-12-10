import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { CurrentUserContext } from '../context/CurrentUserContext.js'
import { PrivateListMessage, ProfileCommentList, ProfileSubmissionList } from './ProfileListPage.jsx'

const currentUser = { id: 11, username: 'pg', apiKey: 'test-pg-key' }
const author = { id: 22, username: 'dhh' }

function render(element) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <CurrentUserContext.Provider value={{ currentUser, users: [currentUser], selectUser() {} }}>
        {element}
      </CurrentUserContext.Provider>
    </MemoryRouter>,
  )
}

const submission = (id) => ({
  id, title: `Post ${id}`, url: null, domain: null, points: 3, comments_count: 0,
  created_at: '2026-11-15T09:12:00.000Z', author, voted: false, hidden: false,
})

test('les submissions del perfil es numeren i es poden votar', () => {
  const html = render(<ProfileSubmissionList submissions={[submission(1), { ...submission(2), voted: true }]} />)

  assert.match(html, /<ol class="submission-list">/)
  assert.match(html, /2\.<\/span>/)
  assert.equal(html.match(/class="vote-button/g)?.length, 2)
  assert.match(html, /class="submission-meta".*<button class="unvote-button"[^>]*>unvote<\/button>/)
})

test('els comentaris del perfil mostren el seu context', () => {
  const comment = {
    id: 31, submission_id: 14, parent_id: 5, body: 'Small pull requests.', deleted: false, points: 2,
    created_at: '2026-11-15T09:12:00.000Z', author, voted: false, favorited: false,
  }
  const html = render(<ProfileCommentList comments={[comment]} userId={22} listName="comments" />)

  assert.match(html, /href="\/submissions\/14"[^>]*>View post<\/a>/)
  assert.match(html, /href="\/comments\/5"[^>]*>Parent comment<\/a>/)
  assert.ok(html.includes('Small pull requests.'))
})

test('les llistes buides ho diuen', () => {
  assert.ok(render(<ProfileSubmissionList submissions={[]} />).includes('There are no posts yet.'))
  assert.ok(render(<ProfileCommentList comments={[]} userId={22} listName="comments" />).includes('There are no comments yet.'))
})

test('a la llista hidden cada fila té el botó unhide; a les altres no n’hi ha', () => {
  const hidden = render(<ProfileSubmissionList submissions={[submission(1), submission(2)]} hidden />)

  assert.equal(hidden.match(/class="hide-button"[^>]*>unhide<\/button>/g)?.length, 2)
  assert.ok(!render(<ProfileSubmissionList submissions={[submission(1)]} />).includes('hide-button'))
})

test('una llista privada d’un altre usuari mostra un missatge clar sense Try again', () => {
  const html = render(<PrivateListMessage />)

  assert.match(html, /role="alert"><p>This list is private. Only the owner of this profile can see it.<\/p>/)
  assert.ok(!html.includes('Try again'))
})
