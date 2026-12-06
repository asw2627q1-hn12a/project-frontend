import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { CurrentUserContext } from '../context/CurrentUserContext.js'
import VoteButton from './VoteButton.jsx'
import VotableSubmissionRow from './VotableSubmissionRow.jsx'

const currentUser = { id: 11, username: 'pg' }
const otherUser = { id: 22, username: 'dhh' }

function render(buttonProps, user = currentUser) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <CurrentUserContext.Provider value={{ currentUser: user, users: [currentUser, otherUser], selectUser() {} }}>
        <VoteButton resourceType="submission" resourceId={7} points={3} voted={false} author={otherUser} {...buttonProps} />
      </CurrentUserContext.Provider>
    </MemoryRouter>,
  )
}

test('el botó mostra el punt i l’estat accessible segons si ja s’ha votat', () => {
  assert.match(render({}), /aria-label="Vote" aria-pressed="false"/)
  assert.match(render({ voted: true }), /aria-label="Remove vote" aria-pressed="true"/)
})

test('oculta el botó per l’autor actual i permet treure el vot si l’autor és nul', () => {
  assert.equal(render({ author: currentUser }), '')
  assert.match(render({ author: null, voted: true }), /aria-label="Remove vote"/)
})

test('la fila adaptable connecta el control i manté el contracte de SubmissionRow', () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <CurrentUserContext.Provider value={{ currentUser, users: [currentUser, otherUser], selectUser() {} }}>
        <VotableSubmissionRow submission={{
          id: 7, title: 'Post', url: null, domain: null, points: 3, comments_count: 0,
          created_at: new Date().toISOString(), author: otherUser, voted: false,
        }} />
      </CurrentUserContext.Provider>
    </MemoryRouter>,
  )
  assert.match(html, /class="submission-vote"><span class="vote-control"><button/)
  assert.ok(html.includes('3 points'))
})
