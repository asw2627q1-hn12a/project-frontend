import { useState } from 'react'
import { useParams } from 'react-router'
import { isNotFound } from '../api/apiClient.js'
import { userPath } from '../api/users.js'
import PageLayout from '../components/PageLayout.jsx'
import RequestState from '../components/RequestState.jsx'
import { useApiData } from '../hooks/useApiData.js'
import { useCurrentUser } from '../hooks/useCurrentUser.js'
import { timeAgo } from '../utils/format.js'
import { parseId } from '../utils/routeParams.js'
import NotFoundPage from './NotFoundPage.jsx'
import './ProfilePage.css'

/*
 * Perfil d'un usuari: /users/:id → GET /api/users/{id} (esquema User).
 * Mostra username, created, karma i about; l'email només si l'usuari del selector és el del perfil.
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
 */
export function ProfileDetail({ user: initialUser }) {
  const { currentUser } = useCurrentUser()
  // eslint-disable-next-line no-unused-vars -- el faran servir el formulari d'edició (TG-136) i US121
  const [user, setUser] = useState(initialUser)
  const isOwner = currentUser.id === user.id

  return (
    <>
      {/* US121: aquí, a dalt de tot, <ProfileImages user={user} onUserChange={setUser} /> (avatar i banner). */}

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

      {/* US120: aquí, sota les dades del perfil, <ProfileNav userId={user.id} isOwner={isOwner} /> (llistes). */}
    </>
  )
}
