import { submissionErrors } from './newPostForm.js'

export function editSubmissionErrors(error) {
  return submissionErrors(error, { fields: ['title', 'url', 'text'], fallback: 'Could not save your changes. Try again.', editing: true })
}
