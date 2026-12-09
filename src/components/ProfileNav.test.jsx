import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import ProfileNav from './ProfileNav.jsx'

const publicLinks = ['submissions', 'comments', 'favorites', 'favorite_comments']
const privateLinks = ['upvoted', 'upvoted_comments', 'hidden']

function render(props, path = '/users/11') {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}><ProfileNav userId={11} {...props} /></MemoryRouter>,
  )
}

function links(html) {
  return [...html.matchAll(/href="\/users\/11\/([^"]*)"/g)].map((match) => match[1])
}

test('al perfil d’un altre usuari només surten les llistes públiques', () => {
  assert.deepEqual(links(render({ isOwner: false })), publicLinks)
})

test('al perfil propi també surten les llistes privades', () => {
  assert.deepEqual(links(render({ isOwner: true })), [...publicLinks, ...privateLinks])
})

test('els enllaços tenen els noms de Hacker News i marquen la llista actual', () => {
  const html = render({ isOwner: true }, '/users/11/upvoted_comments')

  assert.match(html, /href="\/users\/11\/favorite_comments"[^>]*>favorite comments<\/a>/)
  assert.match(html, /aria-current="page"[^>]*href="\/users\/11\/upvoted_comments"[^>]*>upvoted comments<\/a>/)
  assert.equal(html.match(/aria-current="page"/g).length, 1)
})
