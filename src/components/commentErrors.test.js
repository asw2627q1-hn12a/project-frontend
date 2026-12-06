import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ApiError } from '../api/apiClient.js'
import { commentErrorMessage } from './commentErrors.js'

test('un error de xarxa demana tornar-ho a provar', () => {
  assert.equal(commentErrorMessage(new TypeError('Failed to fetch')), 'Could not connect to the server. Try again.')
})

test('un 401 demana triar un usuari de demo', () => {
  assert.equal(commentErrorMessage(new ApiError(401, 'Missing or invalid API key')), 'Select a demo user before commenting.')
})

test('un 404 distingeix entre la submission i el comentari', () => {
  const error = new ApiError(404, 'Comment not found')

  assert.equal(commentErrorMessage(error), 'This post no longer exists.')
  assert.equal(commentErrorMessage(error, { resource: 'comment' }), 'This comment no longer exists.')
})

test('un 5xx no mostra el text tècnic del servidor', () => {
  assert.equal(commentErrorMessage(new ApiError(503, 'Service Unavailable')), 'The server is not responding. Try again in a moment.')
})

test('la resta d’errors de l’API mostren el missatge de l’API', () => {
  assert.equal(commentErrorMessage(new ApiError(400, 'param is missing or the value is empty: comment')), 'param is missing or the value is empty: comment')
})
