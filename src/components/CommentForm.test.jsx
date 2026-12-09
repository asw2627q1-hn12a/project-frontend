import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { CurrentUserContext } from '../context/CurrentUserContext.js'
import CommentDeleteConfirm from './CommentDeleteConfirm.jsx'
import CommentForm from './CommentForm.jsx'
import CommentThread from './CommentThread.jsx'

const pg = { id: 11, username: 'pg' }
const dhh = { id: 22, username: 'dhh' }

const comment = (id, replies = [], extra = {}) => ({
  id,
  submission_id: 7,
  parent_id: null,
  body: `Comentari ${id}`,
  deleted: false,
  points: 1,
  created_at: new Date().toISOString(),
  author: dhh,
  voted: false,
  favorited: false,
  replies,
  ...extra,
})

function render(element) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <CurrentUserContext.Provider value={{ currentUser: pg, users: [pg, dhh], selectUser() {} }}>
        {element}
      </CurrentUserContext.Provider>
    </MemoryRouter>,
  )
}

test('el formulari de comentari té un camp de text i el botó Add comment, sense Cancel', () => {
  const html = render(<CommentForm submissionId={7} />)

  assert.match(html, /<form class="comment-form" noValidate="" aria-busy="false">/)
  assert.match(html, /<textarea name="body" rows="4" aria-label="Comment" aria-invalid="false"><\/textarea>/)
  assert.ok(html.includes('<button type="submit" class="comment-form-submit">Add comment</button>'))
  assert.ok(!html.includes('Cancel'))
  assert.ok(!html.includes('role="alert"'))
})

test('el formulari de resposta mostra Reply i Cancel', () => {
  const html = render(<CommentForm submissionId={7} parentId={5} onCancel={() => {}} />)

  assert.match(html, /<textarea name="body" rows="3" aria-label="Reply"/)
  assert.ok(html.includes('>Reply</button>'))
  assert.ok(html.includes('<button type="button" class="comment-form-cancel">Cancel</button>'))
})

test('el fil mostra reply a cada comentari, també a les respostes, però no als eliminats', () => {
  const deleted = comment(3, [comment(4)], { body: null, author: null, deleted: true })
  const html = render(<CommentThread submissionId={7} comments={[comment(1, [comment(2)]), deleted]} />)

  assert.equal(html.match(/class="comment-action"[^>]*>reply<\/button>/g).length, 3)
  assert.match(html, /<button type="button" class="comment-action" aria-expanded="false">reply<\/button>/)
  assert.ok(!html.includes('comment-form'))
})

test('edit i delete només surten als comentaris de l’usuari del selector', () => {
  const html = render(<CommentThread submissionId={7} comments={[comment(1, [comment(2, [], { author: pg })]), comment(3, [], { author: pg })]} />)

  // Accions de cada comentari, en l'ordre de l'arbre: 1 (dhh), 2 (pg) i 3 (pg).
  const actions = [...html.matchAll(/<article class="comment">.*?<\/article>/g)]
    .map(([article]) => [...article.matchAll(/class="comment-action"[^>]*>(\w+)<\/button>/g)].map((match) => match[1]))

  assert.deepEqual(actions, [['reply'], ['reply', 'edit', 'delete'], ['reply', 'edit', 'delete']])
})

test('el formulari d’edició porta el text actual i els botons Save i Cancel', () => {
  const html = render(<CommentForm comment={comment(5, [], { author: pg, body: 'Text <b>actual</b>' })} onCancel={() => {}} />)

  assert.match(html, /<textarea name="body" rows="3" aria-label="Edit comment"[^>]*>Text &lt;b&gt;actual&lt;\/b&gt;<\/textarea>/)
  assert.ok(html.includes('>Save</button>'))
  assert.ok(html.includes('>Cancel</button>'))
})

test('la confirmació d’esborrat pregunta abans i té Delete i Cancel', () => {
  const html = render(<CommentDeleteConfirm commentId={5} onCancel={() => {}} />)

  assert.match(html, /^<div class="comment-confirm" role="group" aria-labelledby="([^"]+)"><p class="comment-confirm-question" id="\1">Delete this comment\? This cannot be undone.<\/p>/)
  assert.ok(html.includes('<button type="button" class="comment-confirm-delete">Delete</button>'))
  assert.ok(html.includes('>Cancel</button>'))
  assert.ok(!html.includes('role="alert"'))
})
