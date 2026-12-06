import AppLayout from './components/AppLayout.jsx'
import { UserSelector } from './components/UserSelector.jsx'
import { useCurrentUser } from './hooks/useCurrentUser.js'
import NewPostPage from './pages/NewPostPage.jsx'
import './styles.css'

function App() {
  const { currentUser } = useCurrentUser()
  const isSubmitPage = ['/submit', '/submit/'].includes(globalThis.location?.pathname)

  return (
    <AppLayout currentPage={isSubmitPage ? 'Submit' : 'Home'} account={(
      <div className="account-controls">
        <UserSelector />
        <a className="account-profile" href={`/users/${currentUser.id}`}>
          Profile de {currentUser.username}
        </a>
      </div>
    )}>
      {isSubmitPage && <NewPostPage />}
    </AppLayout>
  )
}

export default App
