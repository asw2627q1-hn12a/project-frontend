import { useCurrentUser } from '../hooks/useCurrentUser.js'

export function UserSelector() {
  const { currentUser, users, selectUser } = useCurrentUser()

  return (
    <div className="account-selector">
      <label htmlFor="current-user">Usuari de demo: </label>
      <select
        className="account-select"
        id="current-user"
        value={currentUser.id}
        onChange={(event) => selectUser(event.target.value)}
      >
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.username}
          </option>
        ))}
      </select>
    </div>
  )
}
