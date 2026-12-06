import { Outlet, Route, Routes, Link, useParams } from 'react-router'
import AppLayout from './components/AppLayout.jsx'
import { UserSelector } from './components/UserSelector.jsx'
import { useCurrentUser } from './hooks/useCurrentUser.js'
import CommentPage from './pages/CommentPage.jsx'
import NewPostPage from './pages/NewPostPage.jsx'
import EditSubmissionPage from './pages/EditSubmissionPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import PendingPage from './pages/PendingPage.jsx'
import { parseId } from './utils/routeParams.js'
import './styles.css'
import SubmissionListPage from './pages/SubmissionListPage.jsx'
import SearchPage from './pages/SearchPage.jsx'
import SubmissionPage from './pages/SubmissionPage.jsx'

function RootLayout() {
  const { currentUser } = useCurrentUser()

  return (
    <AppLayout account={(
      <div className="account-controls">
        <UserSelector />
          <Link className="account-profile" to={`/users/${currentUser.id}`}>
            Profile de {currentUser.username}
          </Link>
      </div>
    )}>
      <Outlet />
    </AppLayout>
  )
}

function EditRoute() {
  const id = parseId(useParams().id)
  const { currentUser } = useCurrentUser()
  if (!id) return <NotFoundPage title="Post not found" description="This post does not exist or has been deleted." />
  return <EditSubmissionPage key={`${id}:${currentUser.id}`} id={id} currentUserId={currentUser.id} />
}

function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<SubmissionListPage title="Home" path="/api/submissions" />} />
        <Route path="newest" element={<SubmissionListPage title="New" path="/api/newest" />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="ask" element={<SubmissionListPage title="Ask" path="/api/ask" />} />
        <Route path="submit" element={<NewPostPage />} />
        <Route path="submissions/:id" element={<SubmissionPage />} />
        <Route path="submissions/:id/edit" element={<EditRoute />} />
        <Route path="comments" element={<PendingPage title="Comments" />} />
        <Route path="comments/:id" element={<CommentPage />} />
        <Route path="threads" element={<PendingPage title="Threads" />} />
        <Route path="users/:id" element={<PendingPage title="Profile" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App