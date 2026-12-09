import { useId, useState } from 'react'
import { useParams } from 'react-router'
import { isNotFound } from '../api/apiClient.js'
import { updateUser, userPath } from '../api/users.js'
import PageLayout from '../components/PageLayout.jsx'
import ProfileImages from '../components/ProfileImages.jsx'
import ProfileNav from '../components/ProfileNav.jsx'
import RequestState from '../components/RequestState.jsx'
import { useApiData } from '../hooks/useApiData.js'
import { useCurrentUser } from '../hooks/useCurrentUser.js'
import { timeAgo } from '../utils/format.js'
import { parseId } from '../utils/routeParams.js'
import NotFoundPage from './NotFoundPage.jsx'
import { profileErrors } from './profileErrors.js'
import './ProfilePage.css'

/*
 * Perfil d'un usuari: /users/:id → GET /api/users/{id} (esquema User).
 * Mostra username, created, karma i about; l'email només si l'usuari del selector és el del perfil,
 * que també veu el formulari per editar l'about i l'email.
 * Mostra "Loading…" mentre carrega i el 404 si l'id no és vàlid o l'usuari no existeix.
 * useApiData torna a carregar el perfil quan es canvia d'usuari al selector.
 */
export default function ProfilePage() {
  const id = parseId(useParams().id)
  const { data: user, loading, error, reload } = useApiData(id ? userPath(id) : null)

  if (!id || isNotFound(error)) {
    return <NotFoundPage title="User not found" description="This user does not exist." />
  }

  return (
    <PageLayout title="Profile">
      <RequestState loading={loading} error={error} onRetry={reload} />
      {user && <ProfileDetail user={user} />}
    </PageLayout>
  )
}

/*
 * Perfil ja carregat. Guarda l'usuari en un estat (user, setUser) per actualitzar-lo sense tornar
 * a carregar la pàgina: després del PATCH del formulari i, a US121, després de canviar les imatges.
 * isOwner: l'usuari del selector és el del perfil (pot editar-lo i veure les seves llistes privades).
 * Mentre useApiData carrega (canvi de ruta o d'usuari) el component es desmunta, així que en
 * tornar a muntar-se parteix de les dades noves.
 * updateFields només canvia els camps que rep: cada operació (avatar, banner, formulari) hi passa
 * només els seus. Així, si dues peticions se solapen, la resposta que arriba l'última (que porta
 * una còpia sencera del perfil) no torna a posar els valors antics dels camps de l'altra.
 */
export function ProfileDetail({ user: initialUser }) {
  const { currentUser } = useCurrentUser()
  const [user, setUser] = useState(initialUser)
  const isOwner = currentUser.id === user.id
  const updateFields = (changes) => setUser((current) => ({ ...current, ...changes }))

  return (
    <>
      <ProfileImages user={user} onUserChange={updateFields} />

      <dl className="profile-data">
        <dt>user</dt>
        <dd>{user.username}</dd>
        <dt>created</dt>
        <dd>
          <time dateTime={user.created_at} title={new Date(user.created_at).toLocaleString()}>
            {timeAgo(user.created_at)}
          </time>
        </dd>
        <dt>karma</dt>
        <dd>{user.karma}</dd>
        <dt>about</dt>
        <dd className="profile-about">{user.about}</dd>
        {isOwner && user.email && (
          <>
            <dt>email</dt>
            <dd>{user.email}</dd>
          </>
        )}
      </dl>

      {isOwner && <ProfileForm user={user} onUpdated={updateFields} />}

      <ProfileNav userId={user.id} isOwner={isOwner} />
    </>
  )
}

/*
 * Desa el perfil (PATCH /api/users/{id} amb { about, email }) i actualitza l'estat del formulari.
 * L'email pot quedar buit: l'API l'accepta (GitHub no sempre en dona) i només en valida el format,
 * així que el formulari no el comprova i mostra el 422 que torni l'API al costat del camp.
 * S'exporta per provar-la sense navegador, com handleHideClick.
 */
// eslint-disable-next-line react-refresh/only-export-components -- Export necessari per provar el desament.
export async function saveProfile({ userId, about, email, onUpdated, setErrors, setMessage, setIsSubmitting }) {
  setMessage('')
  setErrors({})
  setIsSubmitting(true)
  try {
    const updated = await updateUser(userId, { about: about.trim(), email: email.trim() })
    // Només els camps del formulari: la resta (avatar, banner) pot haver canviat mentrestant.
    onUpdated({ about: updated.about, email: updated.email })
    setMessage('Profile updated.')
  } catch (error) {
    setErrors(profileErrors(error))
  } finally {
    setIsSubmitting(false)
  }
}

/*
 * Formulari per editar l'about i l'email del perfil propi.
 * onUpdated rep { about, email } de la resposta de l'API perquè ProfileDetail mostri les dades noves.
 */
function ProfileForm({ user, onUpdated }) {
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const aboutId = useId()
  const emailId = useId()

  function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const fields = new FormData(event.currentTarget)
    saveProfile({
      userId: user.id,
      about: fields.get('about'),
      email: fields.get('email'),
      onUpdated,
      setErrors,
      setMessage,
      setIsSubmitting,
    })
  }

  return (
    <form className="profile-form" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
      <fieldset className="profile-form-fields" disabled={isSubmitting}>
        <legend>Edit profile</legend>

        <div className="profile-form-field">
          <label htmlFor={aboutId}>About</label>
          <textarea id={aboutId} name="about" rows={5} defaultValue={user.about ?? ''}
            aria-invalid={Boolean(errors.about)} aria-describedby={errors.about ? `${aboutId}-error` : undefined} />
          {errors.about && <p className="profile-form-error" id={`${aboutId}-error`}>{errors.about}</p>}
        </div>

        <div className="profile-form-field">
          <label htmlFor={emailId}>Email</label>
          <input id={emailId} name="email" type="email" defaultValue={user.email ?? ''}
            aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? `${emailId}-error` : undefined} />
          {errors.email && <p className="profile-form-error" id={`${emailId}-error`}>{errors.email}</p>}
        </div>

        <button type="submit" className="profile-form-submit">{isSubmitting ? 'Saving…' : 'Save'}</button>
      </fieldset>

      {errors.form && <p className="profile-form-error" role="alert">{errors.form}</p>}
      <p className="profile-form-status" role="status">{message}</p>
    </form>
  )
}
