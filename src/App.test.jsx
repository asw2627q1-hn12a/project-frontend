import assert from 'node:assert/strict'
import { mock, test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { createRoutesFromElements, matchRoutes, MemoryRouter } from 'react-router'
import App from './App.jsx'
import { handleHideClick } from './components/HideButton.jsx'
import SubmissionList from './components/SubmissionList.jsx'
import VotableSubmissionRow from './components/VotableSubmissionRow.jsx'
import { CurrentUserContext } from './context/CurrentUserContext.js'

const users = [
  { id: 11, username: 'pg', apiKey: 'test-pg-key' },
  { id: 22, username: 'dhh', apiKey: 'test-dhh-key' },
  { id: 33, username: 'matz', apiKey: 'test-matz-key' },
]

const menuLinks = ['/', '/newest', '/threads', '/newcomments', '/ask', '/submit']

function renderAt(path, currentUser = users[0]) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <CurrentUserContext.Provider value={{ currentUser, users, selectUser() {} }}>
        <App />
      </CurrentUserContext.Provider>
    </MemoryRouter>,
  )
}

// Enllaços del menú marcats com a pàgina actual (NavLink posa aria-current="page").
function currentLinks(html) {
  return [...html.matchAll(/<a aria-current="page" class="sidebar-item[^"]*" href="([^"]*)"/g)].map((match) => match[1])
}

// App només declara rutes: podem llegir-ne les props sense executar els efectes de càrrega.
function pageAt(path) {
  const routes = createRoutesFromElements(App().props.children)
  return matchRoutes(routes, path).at(-1).route.element
}

const submission = {
  id: 7, title: 'Post', url: null, domain: null, points: 3, comments_count: 0,
  created_at: '2026-11-15T09:12:00.000Z', author: users[1], voted: false, hidden: false, favorited: false,
}

for (const path of ['/', '/newest', '/ask']) {
  test(`${path} mostra vot i hide als espais de la fila i conserva els favorits`, () => {
    const { rowComponent, renderVote, renderActions } = pageAt(path).props
    assert.equal(rowComponent, VotableSubmissionRow)
    assert.equal(renderVote, undefined)
    const reload = mock.fn()
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={[path]}>
        <CurrentUserContext.Provider value={{ currentUser: users[0], users, selectUser() {} }}>
          <SubmissionList
            submissions={[
              submission,
              { ...submission, id: 8, voted: true },
              { ...submission, id: 9, author: users[0] },
            ]}
            rowComponent={rowComponent}
            renderActions={(item) => renderActions(item, reload)}
          />
        </CurrentUserContext.Provider>
      </MemoryRouter>,
    )

    assert.match(html, /class="submission-vote"><span class="vote-control">/)
    assert.match(html, /aria-label="Vote" aria-pressed="false"/)
    assert.match(html, /class="vote-button is-voted"[^>]*aria-hidden="true" tabindex="-1"/)
    assert.match(html, /class="unvote-button"[^>]*>unvote<\/button>/)
    assert.equal(html.match(/class="vote-button/g)?.length, 2)
    assert.equal(html.match(/class="submission-vote"><\/div>/g)?.length, 1)
    assert.equal(html.match(/class="hide-button"[^>]*>hide<\/button>/g)?.length, 3)
    assert.match(html, /\|<\/span><span class="hide-control">/)
    assert.equal(html.match(/class="favorite-button"/g)?.length, 3)
    assert.ok(html.includes('3 points'))
    const rows = [...html.matchAll(/<article\b[^>]*>(.*?)<\/article>/g)].map((match) => match[1])
    assert.equal(rows.length, 3)
    for (const [index, row] of rows.entries()) {
      assert.ok(row.includes(`<span class="submission-rank">${index + 1}.</span>`))
      assert.match(row, /class="favorite-button"/)
      assert.match(row, /class="hide-button"/)
      if (index < 2) assert.match(row, /class="vote-button/)
      else assert.doesNotMatch(row, /class="vote-button/)
      if (index === 1) {
        assert.match(row, /class="submission-meta".*<\/time><\/a><span><span class="submission-separator"[^>]*>\|<\/span><button class="unvote-button"[^>]*>unvote<\/button>/)
      } else {
        assert.doesNotMatch(row, /unvote-button/)
      }
    }
    assert.equal(reload.mock.callCount(), 0)
  })

  test(`${path} conserva la recàrrega després d’amagar`, async (t) => {
    const fetchMock = mock.method(globalThis, 'fetch', async () =>
      Response.json({ id: 7, hidden: true }, { status: 201 }))
    t.after(() => fetchMock.mock.restore())
    const { renderActions } = pageAt(path).props
    const reload = mock.fn()
    const setError = mock.fn()

    const hide = renderActions(submission, reload)
    await handleHideClick({ ...hide.props, setPending() {}, setError })

    assert.equal(reload.mock.callCount(), 1)
    assert.deepEqual(setError.mock.calls.map(({ arguments: args }) => args[0]), [''])
    assert.deepEqual(fetchMock.mock.calls.map(({ arguments: [url, options] }) => [url, options.method]), [
      ['/api/submissions/7/hide', 'POST'],
    ])
  })
}

test('la ruta de cerca no rep files votables ni els renderers dels llistats', () => {
  const { rowComponent, renderVote, renderActions } = pageAt('/search?q=rails').props
  assert.equal(rowComponent, undefined)
  assert.equal(renderVote, undefined)
  assert.equal(renderActions, undefined)
})

test('l’espai account mostra el selector i l’enllaç al perfil de l’usuari actiu', () => {
  for (const currentUser of users) {
    const html = renderAt('/', currentUser)

    assert.match(html, /class="sidebar-account"><div class="account-controls">/)
    assert.ok(html.includes('id="current-user"'))
    assert.match(html, new RegExp(`href="/users/${currentUser.id}"[^>]*>${currentUser.username}&#x27;s profile</a>`))
    for (const user of users) assert.ok(!html.includes(user.apiKey))
  }
})

test('el menú enllaça totes les seccions i només marca la ruta actual', () => {
  for (const path of menuLinks) {
    const html = renderAt(path)

    for (const href of menuLinks) assert.ok(html.includes(`href="${href}"`), `falta l’enllaç ${href}`)
    assert.deepEqual(currentLinks(html), [path])
  }
})

test('el detall d’un comentari i el perfil no marquen cap secció del menú, ni Home', () => {
  // El detall d'un comentari (/comments/:id) no és una subruta de Comments (/newcomments).
  assert.deepEqual(currentLinks(renderAt('/comments/5')), [])
  assert.deepEqual(currentLinks(renderAt('/users/11')), [])
})

test('el nom del lloc enllaça a la portada', () => {
  assert.match(renderAt('/newest'), /<a class="site-name" href="\/"/)
})

test('la barra de cerca és un formulari actiu i mostra la cerca de la URL', () => {
  const html = renderAt('/search?q=rails%20api')

  assert.match(html, /<form class="site-search" role="search">/)
  assert.match(html, /<input type="search"[^>]*name="q" value="rails api"/)
  assert.doesNotMatch(html, /name="q"[^>]*disabled/)
})

test('/submit mostra el formulari de publicació', () => {
  assert.ok(renderAt('/submit').includes('<form class="new-post'))
})

test('la portada i /newest són llistats amb el títol del menú', () => {
  assert.match(renderAt('/'), /<h1 class="page-title">Home<\/h1>/)
  assert.match(renderAt('/newest'), /<h1 class="page-title">New<\/h1>/)
})

test('la pàgina de cerca mostra el text buscat o una indicació si està buida', () => {
  assert.match(renderAt('/search?q=rails%20api'), /<h1 class="page-title">Search<\/h1><p class="page-description">Results for “rails api”<\/p>/)
  assert.match(renderAt('/search'), /<p class="page-description">Write something in the search bar/)
  assert.match(renderAt('/search?q=%20%20'), /<p class="page-description">Write something in the search bar/)
})

test('els llistats mostren Loading… fins que arriba la resposta de l’API', () => {
  for (const path of ['/', '/newest', '/ask', '/search?q=rails']) {
    assert.ok(renderAt(path).includes('<p class="request-state" role="status">Loading…</p>'), path)
  }
  assert.ok(!renderAt('/search').includes('Loading…'))
})

test('la portada, /newest i /ask són llistats amb el títol del menú', () => {
  assert.match(renderAt('/'), /<h1 class="page-title">Home<\/h1>/)
  assert.match(renderAt('/newest'), /<h1 class="page-title">New<\/h1>/)
  assert.match(renderAt('/ask'), /<h1 class="page-title">Ask<\/h1>/)
})

test('una ruta desconeguda mostra la pàgina 404 dins del layout', () => {
  const html = renderAt('/no-existeix')

  assert.ok(html.includes('Page not found'))
  assert.ok(html.includes('class="sidebar-account"'))
})

test('les pàgines de detall mostren Loading… mentre carreguen', () => {
  assert.match(renderAt('/submissions/7'), /<h1 class="page-title">Post<\/h1><\/header><p class="request-state" role="status">Loading…<\/p>/)
  assert.match(renderAt('/comments/7'), /<h1 class="page-title">Comment<\/h1><\/header><p class="request-state" role="status">Loading…<\/p>/)
})

test('un id invàlid mostra el 404 del recurs sense carregar res', () => {
  for (const id of ['abc', '0', '-3', '7a']) {
    const submission = renderAt(`/submissions/${id}`)
    const comment = renderAt(`/comments/${id}`)

    assert.match(submission, /<h1 class="page-title">Post not found<\/h1><p class="page-description">This post does not exist or has been deleted.<\/p>/)
    assert.match(comment, /<h1 class="page-title">Comment not found<\/h1><p class="page-description">This comment does not exist.<\/p>/)
    for (const html of [submission, comment]) {
      assert.match(html, /href="\/"[^>]*>Back to Home<\/a>/)
      assert.ok(!html.includes('Loading…'))
    }
  }
})


test('la ruta d’edició carrega la publicació i rebutja ids invàlids', () => {
  assert.match(renderAt('/submissions/7/edit'), /Loading…/)
  assert.match(renderAt('/submissions/abc/edit'), /Post not found/)
})

test('/threads mostra els fils de l’usuari del selector mentre carreguen', () => {
  for (const currentUser of users) {
    const html = renderAt('/threads', currentUser)

    assert.match(html, new RegExp(`<h1 class="page-title">Threads</h1><p class="page-description">Comments by ${currentUser.username} and their replies.</p></header><p class="request-state" role="status">Loading…</p>`))
  }
  assert.deepEqual(currentLinks(renderAt('/threads')), ['/threads'])
})

test('/newcomments mostra els comentaris recents mentre carreguen i marca Comments al menú', () => {
  const html = renderAt('/newcomments')

  assert.match(html, /<h1 class="page-title">Comments<\/h1><p class="page-description">The most recent comments on all posts.<\/p><\/header><p class="request-state" role="status">Loading…<\/p>/)
  assert.deepEqual(currentLinks(html), ['/newcomments'])
})

test('les llistes del perfil mostren el títol i els enllaços del perfil mentre carreguen', () => {
  const html = renderAt('/users/22/favorite_comments')

  assert.match(html, /<h1 class="page-title">Favorite comments<\/h1><\/header><nav class="profile-nav"/)
  assert.match(html, /<p class="request-state" role="status">Loading…<\/p>/)
  assert.deepEqual(currentLinks(html), [])
})

test('una llista del perfil que no existeix o d’un id invàlid mostra el 404', () => {
  for (const path of ['/users/11/foo', '/users/11/constructor']) {
    const html = renderAt(path)

    assert.ok(html.includes('Page not found'), path)
    assert.ok(!html.includes('Loading…'), path)
  }
  for (const path of ['/users/abc/submissions', '/users/0/comments']) {
    const html = renderAt(path)

    assert.ok(html.includes('User not found'), path)
    assert.ok(!html.includes('Loading…'), path)
  }
})

test('una llista privada es demana a l’API també des de l’URL d’un altre usuari', () => {
  // L'API decideix si es pot veure (403 si no és el propietari); la pàgina no es trenca mentre carrega.
  const html = renderAt('/users/22/hidden', users[0])

  assert.match(html, /<h1 class="page-title">Hidden submissions<\/h1>/)
  assert.ok(!html.includes('href="/users/22/hidden"'))
  assert.ok(html.includes('Loading…'))
})

test('/users/:id mostra el perfil mentre carrega i un id invàlid mostra el 404 sense carregar res', () => {
  assert.match(renderAt('/users/11'), /<h1 class="page-title">Profile<\/h1><\/header><p class="request-state" role="status">Loading…<\/p>/)
  for (const id of ['abc', '0', '-3', '7a']) {
    const html = renderAt(`/users/${id}`)

    assert.match(html, /<h1 class="page-title">User not found<\/h1><p class="page-description">This user does not exist.<\/p>/)
    assert.ok(!html.includes('Loading…'))
  }
})
