import { Outlet, Route, Routes, useLocation } from 'react-router'
import AppLayout from './components/AppLayout.jsx'
import { UserSelector } from './components/UserSelector.jsx'
import { useCurrentUser } from './hooks/useCurrentUser.js'
import NewPostPage from './pages/NewPostPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import PendingPage from './pages/PendingPage.jsx'
import './styles.css'

// Pàgina marcada al menú segons la ruta actual (el #96 ho substituirà per NavLink).
const menuPages = { '/': 'Home', '/submit': 'Submit' }

function RootLayout() {
  const { currentUser } = useCurrentUser()
  const { pathname } = useLocation()
  const currentPage = menuPages[pathname.replace(/(.)\/+$/, '$1')]

  return (
    <AppLayout currentPage={currentPage} account={(
      <div className="account-controls">
        <UserSelector />
        <a className="account-profile" href={`/users/${currentUser.id}`}>
          Profile de {currentUser.username}
        </a>
      </div>
    )}>
      <Outlet />
    </AppLayout>
  )
}

function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<PendingPage title="Top" />} />
        <Route path="newest" element={<PendingPage title="New" />} />
        <Route path="search" element={<PendingPage title="Search" />} />
        <Route path="ask" element={<PendingPage title="Ask" />} />
        <Route path="submit" element={<NewPostPage />} />
        <Route path="submissions/:id" element={<PendingPage title="Submission" />} />
        <Route path="comments" element={<PendingPage title="Comments" />} />
        <Route path="comments/:id" element={<PendingPage title="Comment" />} />
        <Route path="threads" element={<PendingPage title="Threads" />} />
        <Route path="users/:id" element={<PendingPage title="Profile" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App