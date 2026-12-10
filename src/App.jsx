import { Navigate, Outlet, Route, Routes, Link } from 'react-router'
import AppLayout from './components/AppLayout.jsx'
import HideButton from './components/HideButton.jsx'
import { UserSelector } from './components/UserSelector.jsx'
import VoteButton from './components/VoteButton.jsx'
import { useCurrentUser } from './hooks/useCurrentUser.js'
import CommentPage from './pages/CommentPage.jsx'
import NewPostPage from './pages/NewPostPage.jsx'
import EditSubmissionPage from './pages/EditSubmissionPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import ProfileListPage from './pages/ProfileListPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import RecentCommentsPage from './pages/RecentCommentsPage.jsx'
import './styles.css'
import SubmissionListPage from './pages/SubmissionListPage.jsx'
import SearchPage from './pages/SearchPage.jsx'
import SubmissionPage from './pages/SubmissionPage.jsx'
import ThreadsPage from './pages/ThreadsPage.jsx'

function renderSubmissionVote(submission, reload) {
  return (
    <VoteButton
      resourceType="submission"
      resourceId={submission.id}
      voted={submission.voted}
      points={submission.points}
      author={submission.author}
      onVoteStateChange={() => reload()}
    />
  )
}

function renderSubmissionActions(submission, reload) {
  return (
    <HideButton
      key="hide"
      id={submission.id}
      hidden={submission.hidden}
      onHidden={() => reload()}
    />
  )
}

function RootLayout() {
  const { currentUser } = useCurrentUser()

  return (
    <AppLayout account={(
      <div className="account-controls">
        <UserSelector />
        <Link className="account-profile" to={`/users/${currentUser.id}`}>
          {currentUser.username}&apos;s profile
        </Link>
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
        <Route index element={<SubmissionListPage title="Home" path="/api/submissions" renderVote={renderSubmissionVote} renderActions={renderSubmissionActions} />} />
        <Route path="newest" element={<SubmissionListPage title="New" path="/api/newest" renderVote={renderSubmissionVote} renderActions={renderSubmissionActions} />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="ask" element={<SubmissionListPage title="Ask" path="/api/ask" renderVote={renderSubmissionVote} renderActions={renderSubmissionActions} />} />
        <Route path="submit" element={<NewPostPage />} />
        <Route path="submissions/:id" element={<SubmissionPage />} />
        <Route path="submissions/:id/edit" element={<EditSubmissionPage />} />
        <Route path="newcomments" element={<RecentCommentsPage />} />
        {/* La llista de comentaris recents és a /newcomments, com a Hacker News. */}
        <Route path="comments" element={<Navigate to="/newcomments" replace />} />
        <Route path="comments/:id" element={<CommentPage />} />
        <Route path="threads" element={<ThreadsPage />} />
        <Route path="users/:id" element={<ProfilePage />} />
        <Route path="users/:id/:list" element={<ProfileListPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
