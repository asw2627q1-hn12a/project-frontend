import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ApiError } from '../api/apiClient.js'
import { commentErrorMessage } from './commentErrors.js'

const validationError = (details) => new ApiError(422, 'Validation failed', { error: 'validation_failed', message: 'Validation failed', details })

test('un error de xarxa demana tornar-ho a provar', () => {
  assert.equal(commentErrorMessage(new TypeError('Failed to fetch')), 'Could not connect to the server. Try again.')
})

test('un 401 demana triar un usuari de demo', () => {
  assert.equal(commentErrorMessage(new ApiError(401, 'Missing or invalid API key')), 'Select a demo user before commenting.')
})

test('un 404 distingeix entre la submission i el comentari', () => {
  const error = new ApiError(404, 'Resource not found')

  assert.equal(commentErrorMessage(error), 'This post no longer exists.')
  for (const action of ['reply', 'edit', 'delete']) {
    assert.equal(commentErrorMessage(error, { action }), 'This comment no longer exists.')
  }
})

test('un 403 en editar o esborrar explica que només l’autor pot fer-ho i no si està esborrat', () => {
  for (const message of ['You can only modify your own content', 'Deleted comments cannot be modified']) {
    const error = new ApiError(403, message, { error: 'forbidden', message })

    assert.equal(commentErrorMessage(error, { action: 'edit' }), "You can't edit this comment. Only its author can, and not after it has been deleted.")
    assert.equal(commentErrorMessage(error, { action: 'delete' }), "You can't delete this comment. Only its author can, and not if it has already been deleted.")
  }
})

test('un 403 en comentar o respondre mostra el missatge de l’API', () => {
  const error = new ApiError(403, 'Forbidden')

  assert.equal(commentErrorMessage(error), 'Forbidden')
  assert.equal(commentErrorMessage(error, { action: 'reply' }), 'Forbidden')
})

test('un 422 mostra els errors de validació del text amb el nom del camp', () => {
  const error = validationError({ body: ["can't be blank"] })

  assert.equal(commentErrorMessage(error), "Comment can't be blank.")
  assert.equal(commentErrorMessage(error, { action: 'edit' }), "Comment can't be blank.")
  assert.equal(commentErrorMessage(error, { action: 'reply' }), "Reply can't be blank.")
  assert.equal(commentErrorMessage(validationError({ body: ["can't be blank", 'is too long'] })), "Comment can't be blank, is too long.")
})

test('un 422 sense detalls del text mostra un missatge general i no "Validation failed"', () => {
  for (const details of [undefined, {}, { parent: ['must belong to the same submission'] }, { body: [] }, { body: 'invalid' }]) {
    assert.equal(commentErrorMessage(validationError(details)), 'The comment is not valid. Check it and try again.')
  }
  assert.equal(commentErrorMessage(validationError({}), { action: 'reply' }), 'The reply is not valid. Check it and try again.')
})

test('un 5xx no mostra el text tècnic del servidor', () => {
  assert.equal(commentErrorMessage(new ApiError(503, 'Service Unavailable')), 'The server is not responding. Try again in a moment.')
})

test('la resta d’errors de l’API mostren el missatge de l’API', () => {
  assert.equal(commentErrorMessage(new ApiError(400, 'Missing or invalid parameter or JSON body')), 'Missing or invalid parameter or JSON body')
})
