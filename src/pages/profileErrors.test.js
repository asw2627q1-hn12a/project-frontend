import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ApiError } from '../api/apiClient.js'
import { profileErrors } from './profileErrors.js'

const apiError = (status, body) => new ApiError(status, body?.message ?? 'Error', body)

test('un 422 posa els missatges de cada camp al costat del camp, amb el seu nom', () => {
  const error = apiError(422, {
    error: 'validation_failed',
    message: 'Validation failed',
    details: { email: ['is invalid'], about: ['is too long (maximum is 2000 characters)'] },
  })

  assert.deepEqual(profileErrors(error), {
    email: 'Email is invalid.',
    about: 'About is too long (maximum is 2000 characters).',
  })
})

test('un 422 sense detalls dels camps mostra un missatge general i no "Validation failed"', () => {
  for (const details of [undefined, {}, { username: ['is taken'] }, { email: [] }]) {
    assert.deepEqual(profileErrors(apiError(422, { message: 'Validation failed', details })), {
      form: 'The profile is not valid. Check it and try again.',
    })
  }
})

test('els altres errors van a sota del formulari', () => {
  assert.deepEqual(profileErrors(new TypeError('Failed to fetch')), { form: 'Could not connect to the server. Try again.' })
  assert.deepEqual(profileErrors(apiError(401)), { form: 'Select a demo user before editing your profile.' })
  assert.deepEqual(profileErrors(apiError(403)), { form: 'You can only edit your own profile.' })
  assert.deepEqual(profileErrors(apiError(502)), { form: 'The server is not responding. Try again in a moment.' })
  assert.deepEqual(profileErrors(apiError(404, { message: 'User not found' })), { form: 'User not found' })
})
