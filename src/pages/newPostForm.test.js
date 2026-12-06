import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ApiError } from '../api/apiClient.js'
import { newPostErrors, validateNewPost } from './newPostForm.js'

test('validates title and link URL but not an Ask URL', () => {
  assert.deepEqual(validateNewPost('  ', 'not a URL', true), {
    title: 'Enter a title.', url: 'Enter a valid URL starting with http:// or https://.',
  })
  for (const url of ['ftp://example.com', 'https://', 'https://example.com/a b']) {
    assert.ok(validateNewPost('Title', url, true).url)
  }
  assert.deepEqual(validateNewPost(' Title ', ' https://example.com ', true), {})
  assert.deepEqual(validateNewPost('Ask', '', false), {})
})

test('reports duplicate links only with a valid existing post ID', () => {
  assert.deepEqual(newPostErrors(new ApiError(409, 'Conflict', { existing_submission_id: 14 }), true), {
    submission: 'This link has already been posted.', existingId: 14,
  })
  assert.deepEqual(newPostErrors(new ApiError(409, 'Conflict', { existing_submission_id: '14' }), true), { submission: 'Conflict' })
})

test('maps validation errors to relevant fields with an English summary', () => {
  const error = new ApiError(422, 'Les dades no són vàlides', { details: { title: ['cannot be blank'], url: ['is invalid'], text: ['is too long'] } })
  assert.deepEqual(newPostErrors(error, true), { submission: 'Please check the fields below.', title: 'cannot be blank', url: 'is invalid' })
  assert.deepEqual(newPostErrors(error, false), { submission: 'Please check the fields below.', title: 'cannot be blank', text: 'is too long' })
})

test('explains invalid demo credentials and network failures', () => {
  assert.equal(newPostErrors(new ApiError(401, 'Unauthorized', {}), true).submission, "The demo user's API key is not valid.")
  assert.match(newPostErrors(new TypeError('network'), true).submission, /Try again/)
})
