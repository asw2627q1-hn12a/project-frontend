import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { setApiKey } from './api/apiClient.js'
import { demoUsers } from './config/demoUsers.js'
import { CurrentUserProvider } from './context/CurrentUserProvider.jsx'

let savedUserId = null

try {
  savedUserId = localStorage.getItem('hn.currentUserId')
} catch {
  // Si no es pot llegir la selecció, es farà servir el primer usuari.
}

const initialUser = demoUsers.find((user) => user.id === savedUserId)
  ?? demoUsers[0]

setApiKey(initialUser.apiKey)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CurrentUserProvider initialUser={initialUser}>
      <App />
    </CurrentUserProvider>
  </StrictMode>,
)
