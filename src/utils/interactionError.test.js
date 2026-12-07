import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ApiError } from '../api/apiClient.js'
import { describeInteractionError } from './interactionError.js'

const apiError = (status) => new ApiError(status, 'Server message', { error: 'test_error' })

for (const action of ['vote', 'unvote', 'hide', 'unhide']) {
  test(`${action}: 401 identifica la clau API invàlida`, () => {
    assert.deepEqual(describeInteractionError(apiError(401), { action }), {
      message: "The demo user's API key is not valid.",
    })
  })

  test(`${action}: 404 identifica el post desaparegut`, () => {
    assert.deepEqual(describeInteractionError(apiError(404), { action }), {
      message: 'This post no longer exists.',
    })
  })

  test(`${action}: un error de xarxa permet tornar-ho a provar`, () => {
    assert.deepEqual(describeInteractionError(new TypeError('Failed to fetch'), { action }), {
      message: 'Could not complete the action. Try again.',
    })
  })
}

test('403 en votar un post propi', () => {
  assert.deepEqual(describeInteractionError(apiError(403)), {
    message: "You can't vote for your own post.",
  })
})

test('403 en votar un comentari esborrat', () => {
  assert.deepEqual(describeInteractionError(apiError(403), { resourceType: 'comment' }), {
    message: "You can't vote for your own or a deleted comment.",
  })
})

test('404 identifica el comentari desaparegut', () => {
  for (const action of ['vote', 'unvote']) {
    assert.deepEqual(describeInteractionError(apiError(404), { action, resourceType: 'comment' }), {
      message: 'This comment no longer exists.',
    })
  }
})

for (const [action, expected] of [
  ['vote', { voted: true }],
  ['unvote', { voted: false }],
  ['hide', { hidden: true }],
  ['unhide', { hidden: false }],
]) {
  test(`${action}: 409 retorna l'estat a resincronitzar sense missatge d'error`, () => {
    assert.deepEqual(describeInteractionError(apiError(409), { action }), expected)
  })
}

test('els errors inesperats tenen un missatge segur i no mostren el del servidor', () => {
  assert.deepEqual(describeInteractionError(apiError(500)), {
    message: 'Could not complete the action. Try again.',
  })
})

test('un error que no és ApiError no es tracta com un conflicte encara que tingui status', () => {
  assert.deepEqual(describeInteractionError({ status: 409 }), {
    message: 'Could not complete the action. Try again.',
  })
})
