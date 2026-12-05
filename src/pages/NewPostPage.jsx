import { useState } from 'react'
import { ApiError, post } from '../api/apiClient.js'
import PageLayout from '../components/PageLayout.jsx'
import './NewPostPage.css'

export default function NewPostPage() {
  const [type, setType] = useState('link')
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const isLink = type === 'link'

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const form = event.currentTarget
    const fields = new FormData(form)
    const title = fields.get('title').trim()
    const url = isLink ? fields.get('url').trim() : ''
    const validationErrors = {}

    if (!title) {
      validationErrors.title = 'Enter a title.'
    }
    if (isLink && (!/^https?:\/\//i.test(url) || /\s/.test(url) || !URL.canParse(url))) {
      validationErrors.url = 'Enter a valid URL starting with http:// or https://.'
    }

    setErrors(validationErrors)
    setMessage('')
    const firstInvalidField = Object.keys(validationErrors)[0]
    if (firstInvalidField) {
      form.elements.namedItem(firstInvalidField).focus()
      return
    }

    setIsSubmitting(true)
    const submission = isLink ? { title, url } : { title, text: fields.get('text').trim() }

    try {
      await post('/api/submissions', submission)
      form.reset()
      setMessage('Post published.')
    } catch (error) {
      const requestError = error instanceof ApiError ? error.message : 'Could not publish the post. Try again.'
      setErrors({
        submission: error instanceof ApiError && error.status === 401
          ? 'Select a demo user before publishing.'
          : requestError,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <PageLayout title="New post">
      <form className="new-post-form" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
        <fieldset className="new-post-fields" disabled={isSubmitting}>
          <fieldset className="new-post-type">
            <legend>Post type</legend>
            <div className="new-post-options">
              <label>
                <input type="radio" name="type" value="link" checked={isLink} onChange={() => setType('link')} />
                Link
              </label>
              <label>
                <input type="radio" name="type" value="ask" checked={!isLink} onChange={() => setType('ask')} />
                Ask
              </label>
            </div>
          </fieldset>

          <div className="new-post-field">
            <label htmlFor="post-title">Title</label>
            <input id="post-title" name="title" type="text" required
              aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'post-title-error' : undefined} />
            {errors.title && <p className="new-post-error" id="post-title-error">{errors.title}</p>}
          </div>

          <div className="new-post-field" hidden={!isLink}>
            <label htmlFor="post-url">URL</label>
            <input id="post-url" name="url" type="url" placeholder="https://example.com" required disabled={!isLink}
              aria-invalid={Boolean(errors.url)} aria-describedby={errors.url ? 'post-url-error' : undefined} />
            {errors.url && <p className="new-post-error" id="post-url-error">{errors.url}</p>}
          </div>

          <div className="new-post-field" hidden={isLink}>
            <label htmlFor="post-text">Text <span>(optional)</span></label>
            <textarea id="post-text" name="text" rows={4} disabled={isLink} />
          </div>

          <button type="submit" className="new-post-submit">{isSubmitting ? 'Publishing…' : 'Publish post'}</button>
        </fieldset>

        {errors.submission && <p className="new-post-error" role="alert">{errors.submission}</p>}
        <p className="new-post-status" role="status">{message}</p>
      </form>
    </PageLayout>
  )
}
