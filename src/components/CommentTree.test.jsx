import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { CurrentUserContext } from '../context/CurrentUserContext.js'
import CommentContext from './CommentContext.jsx'
import CommentItem from './CommentItem.jsx'
import CommentTree from './CommentTree.jsx'

const pg = { id: 11, username: 'pg' }
const dhh = { id: 22, username: 'dhh' }

const comment = (id, replies = [], extra = {}) => ({
  id,
  submission_id: 7,
  parent_id: null,
  body: `Comentari ${id}`,
  deleted: false,
  points: 1,
  created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  author: dhh,
  voted: false,
  favorited: false,
  replies,
  ...extra,
})

const deleted = (id, replies = []) => comment(id, replies, { body: null, author: null, deleted: true })

function render(element, currentUser = pg) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <CurrentUserContext.Provider value={{ currentUser, users: [pg, dhh], selectUser() {} }}>
        {element}
      </CurrentUserContext.Provider>
    </MemoryRouter>,
  )
}

test('un comentari mostra punts, autor, temps i text, i enllaça al perfil i al detall', () => {
  const html = render(<CommentItem comment={comment(5, [], { points: 3 })} />)

  assert.ok(html.includes('3 points'))
  assert.match(html, /href="\/users\/22"[^>]*>dhh<\/a>/)
  assert.match(html, /href="\/comments\/5"[^>]*><time[^>]*>5 minutes ago<\/time><\/a>/)
  assert.ok(html.includes('<p class="comment-text">Comentari 5</p>'))
})

test('el botó de vot surt als comentaris d’altres usuaris però no als propis', () => {
  assert.match(render(<CommentItem comment={comment(5)} />), /class="comment-vote"><span class="vote-control"><button[^>]*aria-label="Vote"/)
  assert.match(render(<CommentItem comment={comment(5, [], { author: pg })} />), /class="comment-vote"><\/div>/)
  assert.doesNotMatch(render(<CommentItem comment={comment(5, [], { author: pg, voted: true })} />), /vote-button|unvote-button/)
})

test('un comentari votat amaga la fletxa i mostra unvote al subtext amb favorit i accions', () => {
  const html = render(<CommentItem comment={comment(5, [], { voted: true })} actions={<button type="button">reply</button>} />)
  assert.match(html, /class="comment-vote"><span class="vote-control"><button class="vote-button is-voted"[^>]*aria-hidden="true" tabindex="-1"/)
  assert.match(html, /class="comment-meta".*<\/time><\/a><span><span class="comment-separator"[^>]*>\|<\/span><button class="unvote-button"[^>]*>unvote<\/button>/)
  assert.match(html, /class="favorite-button"/)
  assert.match(html, />reply<\/button>/)
})

test('unvote també es mostra a les respostes votades i respecta els slots', () => {
  const html = render(
    <CommentTree
      comments={[comment(1, [comment(2, [], { voted: true })])]}
      renderFavorite={(c) => <button type="button">fav {c.id}</button>}
      renderActions={(c) => <button type="button">reply {c.id}</button>}
      renderContent={(c) => c.id === 2 && <form>Edit reply</form>}
    />,
  )
  assert.equal(html.match(/class="unvote-button"/g)?.length, 1)
  assert.match(html, /unvote<\/button>.*>fav 2<\/button>.*>reply 2<\/button>/)
  assert.ok(html.includes('<form>Edit reply</form>'))
})

test('el favorit apareix en comentaris propis i permet retirar-lo dels eliminats', () => {
  assert.match(render(<CommentItem comment={comment(5, [], { author: pg })} />), /aria-label="Add to favorites"/)
  assert.match(render(<CommentItem comment={{ ...deleted(6), favorited: true }} />), /aria-label="Remove from favorites"/)
  assert.doesNotMatch(render(<CommentItem comment={deleted(6)} />), /favorite-button/)
})

test('un comentari eliminat no mostra text, autor ni vot, però sí el temps', () => {
  const html = render(<CommentItem comment={deleted(6)} />)

  assert.match(html, /^<article class="comment comment-deleted">/)
  assert.match(html, /\[deleted\] <a href="\/comments\/6"[^>]*><time/)
  assert.ok(!html.includes('comment-text'))
  assert.ok(!html.includes('vote-control'))
  assert.doesNotMatch(render(<CommentItem comment={{ ...deleted(6), voted: true }} />), /vote-button|unvote-button/)
  assert.ok(!html.includes('point'))
})

test('el text conserva els caràcters tal com arriben, sense interpretar HTML', () => {
  const html = render(<CommentItem comment={comment(5, [], { body: '<b>hola</b>\nadeu' })} />)

  assert.ok(html.includes('<p class="comment-text">&lt;b&gt;hola&lt;/b&gt;\nadeu</p>'))
})

test('l’arbre niua les respostes en l’ordre de l’API', () => {
  const html = render(<CommentTree comments={[comment(1, [comment(2, [comment(3)])]), comment(4)]} />)

  assert.match(html, /^<ul class="comment-tree"><li>.*Comentari 1.*<ul class="comment-tree"><li>.*Comentari 2.*<ul class="comment-tree"><li>.*Comentari 3/)
  assert.equal(html.match(/<ul class="comment-tree">/g).length, 3)
  assert.match(html, /Comentari 3<\/p><\/div><\/article><\/li><\/ul><\/li><\/ul><\/li><li>.*Comentari 4/)
})

test('un comentari eliminat manté el seu lloc i les seves respostes', () => {
  const html = render(<CommentTree comments={[comment(1), deleted(2, [comment(3), comment(4)]), comment(5)]} />)

  assert.match(html, /Comentari 1.*comment-deleted.*\[deleted\].*<ul class="comment-tree">.*Comentari 3.*Comentari 4.*<\/ul><\/li><li>.*Comentari 5/)
})

test('un comentari sense respostes no crea cap llista buida', () => {
  assert.equal(render(<CommentTree comments={[comment(1)]} />).match(/<ul/g).length, 1)
})

test('les funcions render reben cada comentari i omplen els espais, també a les respostes', () => {
  const html = render(
    <CommentTree
      comments={[comment(1, [comment(2)])]}
      renderFavorite={(c) => <button type="button">fav {c.id}</button>}
      renderActions={(c) => [<button key="reply" type="button">reply {c.id}</button>]}
    />,
  )

  for (const id of [1, 2]) {
    assert.ok(html.includes(`<button type="button">fav ${id}</button>`))
    assert.ok(html.includes(`|</span><button type="button">reply ${id}</button>`))
  }
})

test('renderAfter mostra el contingut sota el comentari i abans de les respostes', () => {
  const html = render(
    <CommentTree
      comments={[comment(1, [comment(2)])]}
      renderAfter={(c) => c.id === 1 && <form>reply to {c.id}</form>}
    />,
  )

  assert.match(html, /Comentari 1<\/p><\/div><\/article><form>reply to 1<\/form><ul class="comment-tree">.*Comentari 2/)
  assert.equal(html.match(/<form>/g).length, 1)
})

test('CommentContext enllaça a la submission i, si és una resposta, al comentari pare', () => {
  const root = render(<CommentContext comment={comment(1)} />)
  const reply = render(<CommentContext comment={comment(2, [], { parent_id: 1 })} />)

  assert.match(root, /^<nav class="comment-context" aria-label="Comment context"><a href="\/submissions\/7"[^>]*>View post<\/a><\/nav>$/)
  assert.match(reply, /View post<\/a><span><span class="comment-separator" aria-hidden="true">\|<\/span><a href="\/comments\/1"[^>]*>Parent comment<\/a><\/span><\/nav>$/)
})
