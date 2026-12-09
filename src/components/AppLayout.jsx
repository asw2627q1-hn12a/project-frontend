import { Link, NavLink } from 'react-router'
import SearchBar from './SearchBar.jsx'

const navigationItems = [
  { to: '/newest', label: 'New' },
  { to: '/threads', label: 'Threads' },
  { to: '/newcomments', label: 'Comments' },
  { to: '/ask', label: 'Ask' },
]

export default function AppLayout({ children, account }) {
  return (
    <div className="app">
      <header className="site-header">
        <Link className="site-name" to="/">Hacker News</Link>
        <SearchBar />
      </header>

      <aside className="sidebar">
        <nav aria-label="Main navigation">
          <ul className="sidebar-menu">
            <li>
              <NavLink className="sidebar-item" to="/" end>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9" />
                </svg>
                Home
              </NavLink>
            </li>
            {navigationItems.map(({ to, label }) => (
              <li key={to}>
                <NavLink className="sidebar-item" to={to}>{label}</NavLink>
              </li>
            ))}
            <li>
              <NavLink className="sidebar-item" to="/submit">Submit</NavLink>
            </li>
          </ul>
        </nav>

        <div className="sidebar-account">
          {account ?? (
            <button type="button" className="sidebar-item sidebar-profile" disabled>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="8" r="3" />
                <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
              </svg>
              Profile
            </button>
          )}
        </div>
      </aside>

      <main className="page-content">{children}</main>
    </div>
  )
}