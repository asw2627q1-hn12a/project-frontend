import { useEffect, useState } from 'react'
import { get, put } from '../api/apiClient.js'
import PageLayout from '../components/PageLayout.jsx'
import './EditSubmissionPage.css'

export default function EditSubmissionPage({ id, currentUserId }) {
  const endpoint = '/api/submissions/' + id
  const [submission, setSubmission] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saved, setSaved] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    get(endpoint, { signal: controller.signal }).then(
      (data) => {
        if (!controller.signal.aborted) setSubmission(data)
      },
      (error) => {
        if (!controller.signal.aborted) setLoadError(error.message)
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
    setSaveError('')

    if (!title) {
      setSaveError('Enter a title.')
      return
    }

    if (submission.submission_type === 'url' && !/^https?:\/\//i.test(url)) {
      setSaveError('Enter a URL starting with http:// or https://.')
      return
    }

    setIsSaving(true)
    try {
      await put(endpoint, { title, url: url || null, text })
      setSaved(true)
    } catch (error) {
      setSaveError(error.message || 'Could not save your changes.')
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
        <form className="edit-post-form" onSubmit={handleSubmit} aria-busy={isSaving}>
          <fieldset disabled={isSaving}>
            <label>
              Title
              <input name="title" defaultValue={submission.title} required />
            </label>
            {submission.submission_type === 'url' && (
              <label>
                URL
                <input type="url" name="url" defaultValue={submission.url ?? ''} required />
              </label>
            )}
            <label>
              Text (optional)
              <textarea name="text" rows={4} defaultValue={submission.text ?? ''} />
            </label>
            <button type="submit">{isSaving ? 'Saving…' : 'Save changes'}</button>
          </fieldset>
          {saveError && <p className="edit-post-error" role="alert">{saveError}</p>}
          <p role="status">{saved ? 'Changes saved.' : ''}</p>
        </form>
      )}
    </PageLayout>
  )
}
