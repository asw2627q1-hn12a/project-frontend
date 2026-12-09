import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { createServer } from 'vite'

test('les accions de la submission només es mostren a l’autor seleccionat', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { SubmissionDetail } = await server.ssrLoadModule('/src/pages/SubmissionPage.jsx')
    const { CurrentUserContext } = await server.ssrLoadModule('/src/context/CurrentUserContext.js')
    const submission = { id: 7, title: 'Post', author: { id: 11, username: 'author' }, points: 1,
      comments_count: 0, comments: [], created_at: new Date().toISOString() }
    function render(id) {
      return renderToStaticMarkup(createElement(MemoryRouter, null,
        createElement(CurrentUserContext.Provider, { value: { currentUser: { id } } },
          createElement(SubmissionDetail, { submission }))))
    }
    const author = render(11)
    assert.match(author, /href="\/submissions\/7\/edit"/)
    assert.match(author, />Delete post<\/button>/)
    const other = render(22)
    assert.doesNotMatch(other, /href="\/submissions\/7\/edit"/)
    assert.doesNotMatch(other, />Delete post<\/button>/)
  } finally {
    await server.close()
  }
})
