import { useEffect, useId, useState } from 'react'
import { deleteUserImage, uploadUserImage } from '../api/userImages.js'
import { useCurrentUser } from '../hooks/useCurrentUser.js'
import './ProfileImages.css'

/*
 * Banner i avatar d'un perfil (#141). Tothom veu avatar_url i banner_url (si no n'hi ha cap de
 * pujada, l'API hi posa les imatges per defecte). Només el propietari (l'usuari del selector) veu
 * els controls per canviar-les.
 * Ús: <ProfileImages user={user} onUserChange={setUser} />
 * onUserChange rep el perfil (esquema User) que retorna l'API després de cada canvi.
 */
export default function ProfileImages({ user, onUserChange }) {
  const { currentUser } = useCurrentUser()
  const isOwner = user.id === currentUser.id
  // La key buida l'estat (previsualització, errors) si canvia el perfil o l'usuari del selector.
  const fieldKey = `${user.id}-${currentUser.id}`

  return (
    <section className="profile-images" aria-label="Profile images">
      <ImageField key={`banner-${fieldKey}`} kind="banner" user={user} isOwner={isOwner} onUserChange={onUserChange} />
      <ImageField key={`avatar-${fieldKey}`} kind="avatar" user={user} isOwner={isOwner} onUserChange={onUserChange} />
    </section>
  )
}

// Amb file puja la imatge (PUT); sense file l'elimina (DELETE) i torna la imatge per defecte.
// eslint-disable-next-line react-refresh/only-export-components -- Export necessari per provar la petició.
export async function changeImage({ userId, kind, file, onUserChange, setPending, setError }) {
  setPending(true)
  setError('')
  try {
    onUserChange(await (file ? uploadUserImage(userId, kind, file) : deleteUserImage(userId, kind)))
  } catch (error) {
    setError(error.message)
  } finally {
    setPending(false)
  }
}

// kind és 'avatar' o 'banner'.
function ImageField({ kind, user, isOwner, onUserChange }) {
  const [preview, setPreview] = useState(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const errorId = useId()

  // Allibera la URL temporal de la previsualització quan canvia o es desmunta el component.
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  function handleFileChange(event) {
    const file = event.currentTarget.files[0]
    setError('')
    setPreview(file ? URL.createObjectURL(file) : null)
  }

  function clearPreview(form) {
    form.reset()
    setPreview(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const file = new FormData(form).get('image')
    if (pending || !file?.size) return

    await changeImage({ userId: user.id, kind, file, onUserChange, setPending, setError })
    clearPreview(form)
  }

  async function handleRemove() {
    if (pending) return
    await changeImage({ userId: user.id, kind, file: null, onUserChange, setPending, setError })
  }

  return (
    <div className={`profile-${kind}`}>
      <img
        className={`profile-${kind}-image`}
        src={preview ?? user[`${kind}_url`]}
        alt={`${user.username}'s ${kind}${preview ? ' (preview)' : ''}`}
      />

      {isOwner && (
        <form className="profile-image-form" onSubmit={handleSubmit} aria-busy={pending}>
          <fieldset className="profile-image-fields" disabled={pending}>
            <label className="profile-image-label">
              {`Change ${kind}`}
              <input
                type="file"
                name="image"
                onChange={handleFileChange}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
              />
            </label>
            {!preview && (
              <button className="profile-image-link" type="button" onClick={handleRemove}>
                {`Remove ${kind}`}
              </button>
            )}
            {preview && (
              <span className="profile-image-buttons">
                <button className="profile-image-submit" type="submit">{pending ? 'Uploading…' : 'Upload'}</button>
                <button className="profile-image-link" type="button" onClick={(event) => clearPreview(event.currentTarget.form)}>
                  Cancel
                </button>
              </span>
            )}
          </fieldset>
          {error && <p id={errorId} className="profile-image-error" role="alert">{error}</p>}
        </form>
      )}
    </div>
  )
}
