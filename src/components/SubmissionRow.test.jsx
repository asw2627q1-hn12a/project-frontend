import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import SubmissionRow from './SubmissionRow.jsx'

const base = {
  id: 7,
  title: 'Ruby on Rails 8.0 released',
  url: 'https://rubyonrails.org/',
  text: null,
  submission_type: 'url',
  domain: 'rubyonrails.org',
  points: 12,
  comments_count: 3,
  created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  author: { id: 11, username: 'pg' },
  voted: false,
  hidden: false,
  favorited: false,
}

function render(props) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <SubmissionRow submission={base} {...props} />
    </MemoryRouter>,
  )
}

test('una submission url enllaça a la web externa i mostra el domini', () => {
  const html = render()

  assert.match(html, /<a class="submission-title" href="https:\/\/rubyonrails.org\/" target="_blank" rel="noopener noreferrer">Ruby on Rails 8.0 released<\/a>/)
  assert.ok(html.includes('(rubyonrails.org)'))
})

test('una submission ask enllaça al detall i no mostra domini', () => {
  const ask = { ...base, url: null, domain: null, submission_type: 'ask', text: 'Pregunta?' }
  const html = renderToStaticMarkup(<MemoryRouter><SubmissionRow submission={ask} /></MemoryRouter>)

  assert.match(html, /<a class="submission-title" href="\/submissions\/7"[^>]*>Ruby on Rails 8.0 released<\/a>/)
  assert.ok(!html.includes('submission-domain'))
})

test('la línia de detalls mostra punts, autor, temps i comentaris', () => {
  const html = render()

  assert.ok(html.includes('12 points'))
  assert.match(html, /href="\/users\/11"[^>]*>pg<\/a>/)
  assert.ok(html.includes('2 hours ago'))
  assert.match(html, /href="\/submissions\/7"[^>]*>3 comments<\/a>/)
})

test('el rank és opcional', () => {
  assert.ok(render({ rank: 4 }).includes('<span class="submission-rank">4.</span>'))
  assert.ok(!render().includes('submission-rank'))
})

test('els espais vote, unvote, favorite i actions mostren el que passa el pare', () => {
  const html = render({
    vote: <button type="button">▲</button>,
    unvote: <button type="button">unvote</button>,
    favorite: <button type="button">☆</button>,
    actions: [<button key="hide" type="button">hide</button>, <a key="edit" href="/x">edit</a>],
  })

  assert.match(html, /<div class="submission-vote"><button type="button">▲<\/button><\/div>/)
  assert.match(html, /<\/time><\/a><span><span class="submission-separator" aria-hidden="true">\|<\/span><button type="button">unvote<\/button><\/span><span>/)
  assert.match(html, /\(rubyonrails.org\)<\/span><button type="button">☆<\/button><\/h2>/)
  assert.match(html, /\|<\/span><button type="button">hide<\/button><\/span><span>.*\|<\/span><a href="\/x">edit<\/a>/)
})
