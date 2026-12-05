import { useCallback, useMemo, useState } from 'react'
import { setApiKey } from '../api/apiClient.js'
import { findUserById } from '../config/currentUser.js'
import { CurrentUserContext } from './CurrentUserContext.js'

export function CurrentUserProvider({ initialUser, users, children }) {
  const [currentUser, setCurrentUser] = useState(initialUser)

  const selectUser = useCallback((id) => {
    const user = findUserById(users, id)

    if (!user || user.id === currentUser.id) return

    setApiKey(user.apiKey)

    try {
      localStorage.setItem('hn.currentUserId', String(user.id))
    } catch {
      // Si no es pot persistir, la selecció continua funcionant en memòria.
    }

    setCurrentUser(user)
  }, [currentUser.id, users])

  // Les vistes dependents han de carregar dades amb [currentUser.id].
  // Cal usar un flag ignore, activat a la neteja, per ignorar respostes antigues.
  const value = useMemo(() => ({
    currentUser,
    users,
    selectUser,
  }), [currentUser, users, selectUser])

  return (
    <CurrentUserContext.Provider value={value}>
      {children}
    </CurrentUserContext.Provider>
  )
}
