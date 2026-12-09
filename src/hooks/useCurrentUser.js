import { useContext } from 'react'
import { CurrentUserContext } from '../context/CurrentUserContext.js'

export function useCurrentUser() {
  const context = useContext(CurrentUserContext)

  if (context === undefined) {
    throw new Error(
      'useCurrentUser s’ha d’utilitzar dins de CurrentUserProvider',
    )
  }

  return context
}
