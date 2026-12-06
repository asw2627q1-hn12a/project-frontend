import PageLayout from '../components/PageLayout.jsx'

// Pantalla provisional per a les rutes que encara no estan implementades.
// ELIMINAR EN UN FUTUR !!! , esta ara mateix perque a App.jsx hi ha routes que no existeixen
export default function PendingPage({ title }) {
  return (
    <PageLayout title={title} description="Aquesta pantalla encara està en construcció." />
  )
}