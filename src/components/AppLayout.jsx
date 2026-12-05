import { useState } from 'react'

const navigationItems = ['Latest', 'Ask', 'Comments', 'My threads', '+ New post']

export default function AppLayout({ children, currentUser, onLogin }) {
  const [selectedItem, setSelectedItem] = useState('Home')
  const activeItem = selectedItem === 'Profile' && !currentUser ? 'Home' : selectedItem

  return (
    <div className="app">
      <header className="site-header">
        <span className="site-name">Hacker News</span>
        <div className="site-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 4 4" strokeLinecap="round" />
          </svg>
          <input type="search" aria-label="Search posts" placeholder="Search posts" disabled />
        </div>
      </header>

      <aside className="sidebar">
        <nav aria-label="Main navigation">
          <ul className="sidebar-menu">
            <li>
              <button
                type="button"
                className="sidebar-item"
                aria-pressed={activeItem === 'Home'}
                onClick={() => setSelectedItem('Home')}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9" />
                </svg>
                Home
              </button>
            </li>
            {navigationItems.map((label) => (
              <li key={label}>
                <button
                  type="button"
                  className="sidebar-item"
                  aria-pressed={activeItem === label}
                  onClick={() => setSelectedItem(label)}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="sidebar-item sidebar-profile"
          aria-pressed={currentUser ? activeItem === 'Profile' : undefined}
          disabled={!currentUser && !onLogin}
          onClick={currentUser ? () => setSelectedItem('Profile') : onLogin}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="8" r="3" />
            <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
          </svg>
          {currentUser ? 'Profile' : 'Log in'}
        </button>
      </aside>

      <main className="page-content">{children}</main>
    </div>
  )
}
