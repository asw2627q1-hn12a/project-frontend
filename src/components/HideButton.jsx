import { useState } from 'react'
import { hideSubmission, unhideSubmission } from '../api/hide.js'

export default function HideButton({ id, hidden, onHidden, onUnhidden }) {
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  async function handleClick() {
    if (pending) return

    setPending(true)
    setFailed(false)

    try {
      if (hidden) {
        await unhideSubmission(id)
        onUnhidden?.()
      } else {
        await hideSubmission(id)
        onHidden?.()
      }
    } catch {
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <button type="button" onClick={handleClick} disabled={pending}>
        {hidden ? 'unhide' : 'hide'}
      </button>
      {failed && <span role="alert">Could not update submission. Please try again.</span>}
    </>
  )
}
