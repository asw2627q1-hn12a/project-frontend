import AppLayout from './components/AppLayout.jsx'
import { UserSelector } from './components/UserSelector.jsx'
import './styles.css'

function App() {
  return <AppLayout account={<UserSelector />} />
}

export default App