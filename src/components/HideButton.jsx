import { useState } from 'react'
import { hideSubmission, unhideSubmission } from '../api/hide.js'
import { describeInteractionError } from '../utils/interactionError.js'
import './HideButton.css'

// eslint-disable-next-line react-refresh/only-export-components -- Export necessari per provar el manejador del clic.
export async function handleHideClick({ id, hidden, onHidden, onUnhidden, setPending, setError }) {
  setPending(true)
  setError('')
  try {
    if (hidden) {
      await unhideSubmission(id)
      onUnhidden?.()
    } else {
      await hideSubmission(id)
      onHidden?.()
    }
  } catch (error) {
    const result = describeInteractionError(error, { action: hidden ? 'unhide' : 'hide' })
    if (typeof result.hidden === 'boolean') {
      if (hidden) onUnhidden?.()
      else onHidden?.()
    } else {
      setError(result.message)
    }
  } finally {
    setPending(false)
  }
}

export default function HideButton({ id, hidden, onHidden, onUnhidden }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function handleClick() {
    if (pending) return
    await handleHideClick({ id, hidden, onHidden, onUnhidden, setPending, setError })
  }

  return (
    <span className="hide-control">
      <button className="hide-button" type="button" onClick={handleClick} disabled={pending}>
        {hidden ? 'unhide' : 'hide'}
      </button>
      {error && <span className="hide-error" role="alert">{error}</span>}
    </span>
  )
}
