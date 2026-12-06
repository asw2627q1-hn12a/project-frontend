import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { setApiKey } from './api/apiClient.js'
import { createDemoUsers } from './config/demoUsers.js'
import { getInitialUser } from './config/currentUser.js'
import { CurrentUserProvider } from './context/CurrentUserProvider.jsx'
import { BrowserRouter } from 'react-router'

let users
let configurationError

try {
  users = createDemoUsers(import.meta.env)
} catch (error) {
  configurationError = error.message
}

let content

if (configurationError) {
  content = (
    <main role="alert">
      <h1>No es pot iniciar el client</h1>
      <p>{configurationError}</p>
      <p>Revisa .env.local i reinicia el servidor de Vite.</p>
    </main>
  )
} else {
  const initialUser = getInitialUser(users)

  setApiKey(initialUser.apiKey)

  content = (
    <BrowserRouter>
      <CurrentUserProvider initialUser={initialUser} users={users}>
        <App />
      </CurrentUserProvider>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {content}
  </StrictMode>,
)
