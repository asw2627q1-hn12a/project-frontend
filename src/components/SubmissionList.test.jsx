import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import SubmissionList from './SubmissionList.jsx'

const submission = (id, title) => ({
  id,
  title,
  url: null,
  text: 'text',
  submission_type: 'ask',
  domain: null,
  points: 1,
  comments_count: 0,
  created_at: new Date().toISOString(),
  author: { id: 11, username: 'pg' },
  voted: false,
  hidden: false,
  favorited: false,
})

function render(submissions) {
  return renderToStaticMarkup(<MemoryRouter><SubmissionList submissions={submissions} /></MemoryRouter>)
}

test('numera les submissions en l’ordre que retorna l’API', () => {
  const html = render([submission(5, 'Primera'), submission(2, 'Segona'), submission(9, 'Tercera')])

  assert.match(html, /^<ol class="submission-list">/)
  assert.equal(html.match(/<li>/g).length, 3)
  assert.match(html, /1\.<\/span>.*Primera.*2\.<\/span>.*Segona.*3\.<\/span>.*Tercera/)
})

test('una llista buida no mostra cap fila', () => {
  assert.equal(render([]), '<ol class="submission-list"></ol>')
})