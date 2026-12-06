import AppLayout from './components/AppLayout.jsx'
import { UserSelector } from './components/UserSelector.jsx'
import { useCurrentUser } from './hooks/useCurrentUser.js'
import NewPostPage from './pages/NewPostPage.jsx'
import EditSubmissionPage from './pages/EditSubmissionPage.jsx'
import './styles.css'

function App() {
  const { currentUser } = useCurrentUser()
  const isSubmitPage = ['/submit', '/submit/'].includes(globalThis.location?.pathname)
  // Resolve the edit URL here until the shared router is available.
  const editMatch = globalThis.location?.pathname.match(/^\/submissions\/(\d+)\/edit\/?$/)
  const editId = editMatch?.[1]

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
      {editId && <EditSubmissionPage key={editId + ':' + currentUser.id} id={editId} currentUserId={currentUser.id} />}
    </AppLayout>
  )
}

export default App
