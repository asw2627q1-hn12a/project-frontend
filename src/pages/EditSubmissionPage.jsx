import { useEffect, useState } from 'react'
import { get, put } from '../api/apiClient.js'
import PageLayout from '../components/PageLayout.jsx'
import { validateNewPost } from './newPostForm.js'
import { editSubmissionErrors } from './editSubmissionErrors.js'
import './EditSubmissionPage.css'

export default function EditSubmissionPage({ id, currentUserId }) {
  const endpoint = '/api/submissions/' + id
  const [submission, setSubmission] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    get(endpoint, { signal: controller.signal }).then(
      (data) => {
        if (!controller.signal.aborted) setSubmission(data)
      },
      (error) => {
        if (!controller.signal.aborted) setLoadError(error.status === 404 ? editSubmissionErrors(error).submission : 'Could not load this post. Try again.')
      },
    )

    return () => controller.abort()
  }, [endpoint])

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSaving) return

    const fields = new FormData(event.currentTarget)
    const title = fields.get('title').trim()
    const url = submission.submission_type === 'url' ? fields.get('url').trim() : null
    const text = fields.get('text')
    setSaved(false)
    setErrors({})

    const validationErrors = validateNewPost(title, url || '', submission.submission_type === 'url')
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors)
      return
    }

    setIsSaving(true)
    try {
      await put(endpoint, { title, url: url || null, text })
      setSaved(true)
    } catch (error) {
      setErrors(editSubmissionErrors(error))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <PageLayout title="Edit post">
      {loadError && <p role="alert">{loadError}</p>}
      {!submission && !loadError && <p role="status">Loading post…</p>}
      {submission && submission.author?.id !== currentUserId && (
        <p role="alert">Only the author can edit this post.</p>
      )}
      {submission && submission.author?.id === currentUserId && (
        <form className="edit-post-form" onSubmit={handleSubmit} noValidate aria-busy={isSaving}>
          <fieldset disabled={isSaving}>
            <label>
              Title
              <input name="title" defaultValue={submission.title} required aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'edit-title-error' : undefined} />
              {errors.title && <span className="edit-post-error" id="edit-title-error">{errors.title}</span>}
            </label>
            {submission.submission_type === 'url' && (
              <label>
                URL
                <input type="url" name="url" defaultValue={submission.url ?? ''} required
                  aria-invalid={Boolean(errors.url || errors.existingId)}
                  aria-describedby={errors.url ? 'edit-url-error' : errors.existingId ? 'edit-form-error' : undefined} />
                {errors.url && <span className="edit-post-error" id="edit-url-error">{errors.url}</span>}
              </label>
            )}
            <label>
              Text (optional)
              <textarea name="text" rows={4} defaultValue={submission.text ?? ''}
                aria-invalid={Boolean(errors.text)} aria-describedby={errors.text ? 'edit-text-error' : undefined} />
              {errors.text && <span className="edit-post-error" id="edit-text-error">{errors.text}</span>}
            </label>
            <button type="submit">{isSaving ? 'Saving…' : 'Save changes'}</button>
          </fieldset>
          {errors.submission && <p className="edit-post-error" id="edit-form-error" role="alert">{errors.submission}</p>}
          {errors.existingId && <a href={`/submissions/${errors.existingId}`}>View existing post</a>}
          <p role="status">{saved ? 'Changes saved.' : ''}</p>
        </form>
      )}
    </PageLayout>
  )
}
