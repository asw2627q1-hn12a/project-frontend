import { useCallback, useMemo, useState } from 'react'
import { setApiKey } from '../api/apiClient.js'
import { demoUsers } from '../config/demoUsers.js'
import { CurrentUserContext } from './CurrentUserContext.js'

export function CurrentUserProvider({ initialUser, children }) {
  const [currentUser, setCurrentUser] = useState(initialUser)

  const selectUser = useCallback((id) => {
    const user = demoUsers.find((candidate) => candidate.id === id)

    if (!user || user.id === currentUser.id) return

    setApiKey(user.apiKey)

    try {
      localStorage.setItem('hn.currentUserId', user.id)
    } catch {
      // Si no es pot persistir, la selecció continua funcionant en memòria.
    }

    setCurrentUser(user)
  }, [currentUser.id])

  // Les vistes dependents han de carregar dades amb [currentUser.id].
  // Cal usar un flag ignore, activat a la neteja, per ignorar respostes antigues.
  const value = useMemo(() => ({
    currentUser,
    users: demoUsers,
    selectUser,
  }), [currentUser, selectUser])

  return (
    <CurrentUserContext.Provider value={value}>
      {children}
    </CurrentUserContext.Provider>
  )
}
