import AppLayout from './components/AppLayout.jsx'
import { UserSelector } from './components/UserSelector.jsx'
import { useCurrentUser } from './hooks/useCurrentUser.js'
import './styles.css'

function App() {
  const { currentUser } = useCurrentUser()

  return (
    <AppLayout account={(
      <div className="account-controls">
        <UserSelector />
        <a className="account-profile" href={`/users/${currentUser.id}`}>
          Profile de {currentUser.username}
        </a>
      </div>
    )} />
  )
}

export default App
