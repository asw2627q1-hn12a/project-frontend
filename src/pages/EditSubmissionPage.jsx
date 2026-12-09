import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { isNotFound, put } from '../api/apiClient.js'
import PageLayout from '../components/PageLayout.jsx'
import RequestState from '../components/RequestState.jsx'
import { useApiData } from '../hooks/useApiData.js'
import { useCurrentUser } from '../hooks/useCurrentUser.js'
import { parseId } from '../utils/routeParams.js'
import NotFoundPage from './NotFoundPage.jsx'
import { validateNewPost } from './newPostForm.js'
import { editSubmissionErrors } from './editSubmissionErrors.js'
import './EditSubmissionPage.css'

export default function EditSubmissionPage() {
  const id = parseId(useParams().id)
  const { currentUser } = useCurrentUser()
  const location = useLocation()
  const { data: submission, loading, error, reload } = useApiData(id ? `/api/submissions/${id}` : null)

  if (!id || isNotFound(error)) return <NotFoundPage title="Post not found" description="This post does not exist or has been deleted." />

  return (
    <PageLayout title="Edit post">
      <RequestState loading={loading} error={error} onRetry={reload} />
      {submission && submission.author?.id !== currentUser.id && <p role="alert">Only the author can edit this post.</p>}
      {submission && submission.author?.id === currentUser.id && <EditForm submission={submission} id={id} from={location.state?.from} />}
    </PageLayout>
  )
}

function EditForm({ submission, id, from }) {
  const endpoint = '/api/submissions/' + id
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSaving) return

    const fields = new FormData(event.currentTarget)
    const title = fields.get('title').trim()
    const url = submission.submission_type === 'url' ? fields.get('url').trim() : null
    const text = fields.get('text').trim()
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
          {errors.existingId && <Link to={`/submissions/${errors.existingId}`}>View existing post</Link>}
          <p role="status">{saved && <>Changes saved. <Link to={`/submissions/${id}`} state={{ from }}>View post</Link></>}</p>
        </form>
  )
}
