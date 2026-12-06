import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { ApiError } from '../api/apiClient.js'
import RequestState from './RequestState.jsx'

const render = (props) => renderToStaticMarkup(<RequestState {...props} />)

test('mostra Loading… mentre carrega', () => {
  assert.equal(render({ loading: true }), '<p class="request-state" role="status">Loading…</p>')
})

test('no mostra res quan la petició ha acabat bé', () => {
  assert.equal(render({ loading: false, error: null }), '')
})

test('un ApiError mostra el missatge de l’API i el botó per tornar-ho a provar', () => {
  const html = render({ error: new ApiError(401, 'Missing or invalid API key'), onRetry() {} })

  assert.match(html, /role="alert"><p>Missing or invalid API key<\/p>/)
  assert.ok(html.includes('>Try again</button>'))
})

test('un error de xarxa mostra un missatge genèric', () => {
  const html = render({ error: new TypeError('Failed to fetch') })

  assert.ok(html.includes('Could not connect to the server.'))
  assert.ok(!html.includes('Failed to fetch'))
  assert.ok(!html.includes('Try again'))
})

test('un error 5xx demana tornar-ho a provar en lloc de mostrar el text tècnic', () => {
  const html = render({ error: new ApiError(500, 'Internal Server Error'), onRetry() {} })

  assert.ok(html.includes('The server is not responding. Try again in a moment.'))
  assert.ok(!html.includes('Internal Server Error'))
})