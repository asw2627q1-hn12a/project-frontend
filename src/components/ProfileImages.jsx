import { useEffect, useId, useState } from 'react'
import { ApiError } from '../api/apiClient.js'
import { deleteUserImage, uploadUserImage } from '../api/userImages.js'
import { useCurrentUser } from '../hooks/useCurrentUser.js'
import './ProfileImages.css'

/*
 * Banner i avatar d'un perfil (#141). Tothom veu avatar_url i banner_url (si no n'hi ha cap de
 * pujada, l'API hi posa les imatges per defecte). Només el propietari (l'usuari del selector) veu
 * els controls per canviar-les.
 * Ús: <ProfileImages user={user} onUserChange={updateFields} />
 * onUserChange rep només el camp que ha canviat ({ avatar_url } o { banner_url }), amb el valor que
 * retorna l'API; ProfileDetail el combina amb la resta del perfil.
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
  // Un fitxer de 0 bytes no és cap imatge: s'avisa sense fer la petició.
  if (file && file.size === 0) {
    setError(`The ${kind} file is empty.`)
    return
  }
  setPending(true)
  setError('')
  try {
    const updated = await (file ? uploadUserImage(userId, kind, file) : deleteUserImage(userId, kind))
    // Només la URL d'aquesta imatge: si una altra operació del perfil se solapa, la seva resposta
    // no queda trepitjada per les dades antigues d'aquesta (i al revés).
    const field = `${kind}_url`
    onUserChange({ [field]: updated[field] })
  } catch (error) {
    setError(imageErrorMessage(error, kind))
  } finally {
    setPending(false)
  }
}

/*
 * Missatge per a un error en canviar una imatge. El 422 (no és PNG, JPEG, GIF o WebP, o passa de
 * 2 MB) porta el motiu a details.avatar o details.banner, p. ex. ["must be a PNG, JPEG, GIF or WebP image"].
 */
// eslint-disable-next-line react-refresh/only-export-components -- Export necessari per provar els missatges.
export function imageErrorMessage(error, kind) {
  const label = kind === 'avatar' ? 'Avatar' : 'Banner'
  // Sense ApiError és un error de xarxa (sense connexió, CORS...).
  if (!(error instanceof ApiError)) return 'Could not connect to the server. Try again.'
  if (error.status === 401) return 'Select a demo user before changing images.'
  if (error.status === 403) return `You can only change your own ${kind}.`
  if (error.status === 422) {
    const messages = Array.isArray(error.details?.[kind]) ? error.details[kind].filter(Boolean) : []
    return messages.length > 0 ? `${label} ${messages.join(', ')}.` : `The ${kind} is not a valid image.`
  }
  if (error.status >= 500) return 'The server is not responding. Try again in a moment.'
  return error.message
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
    // Sense cap fitxer triat, el navegador hi posa un File sense nom.
    if (pending || !file?.name) return

    await changeImage({ userId: user.id, kind, file, onUserChange, setPending, setError })
    // Tant si s'ha pujat (ja es veu la nova URL) com si l'API l'ha rebutjat (422), treu la previsualització.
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
                accept="image/png,image/jpeg,image/gif,image/webp"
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
