import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ApiError } from '../api/apiClient.js'
import { editSubmissionErrors } from './editSubmissionErrors.js'

test('maps validation errors to the corresponding fields', () => {
  const error = new ApiError(422, 'Validation failed', { details: { title: ['cannot be blank'], url: ['is invalid'], text: ['is too long'] } })
  assert.deepEqual(editSubmissionErrors(error), {
    submission: 'Please check the fields below.', title: 'cannot be blank', url: 'is invalid', text: 'is too long',
  })
})

test('handles duplicate links with and without a valid existing post', () => {
  assert.deepEqual(editSubmissionErrors(new ApiError(409, 'Conflict', { existing_submission_id: 14 })), {
    submission: 'This link has already been posted.', existingId: 14,
  })
  assert.deepEqual(editSubmissionErrors(new ApiError(409, 'Conflict', { existing_submission_id: '14' })), {
    submission: 'This link has already been posted.',
  })
})

test('handles authorization, missing posts, and network failures', () => {
  assert.match(editSubmissionErrors(new ApiError(401, '', {})).submission, /API key is not valid/)
  assert.match(editSubmissionErrors(new ApiError(403, '', {})).submission, /author/)
  assert.match(editSubmissionErrors(new ApiError(404, '', {})).submission, /no longer exists/)
  assert.match(editSubmissionErrors(new TypeError('network')).submission, /Try again/)
})
