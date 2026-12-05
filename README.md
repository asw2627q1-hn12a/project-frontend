# project-frontend

Client web SPA de Hacker News amb React i Vite (JavaScript), per consumir l'API REST Rails amb la capçalera `X-API-Key`.

## Requisits

- Node.js 24 i npm (verificat amb Node.js 24.22.1).

## Instal·lació i desenvolupament

```powershell
npm install
npm run dev
```

Obre l'URL local que mostra Vite al terminal.

## Plantilla de pantalla

Cada pàgina va dins d'`AppLayout` i fa servir `PageLayout` per al títol i, si cal, una descripció curta. El contingut propi va a dins de la plantilla.

```jsx
import PageLayout from '../components/PageLayout.jsx'

export default function LatestPage() {
  return (
    <PageLayout title="Latest">
      {/* Contingut de la pantalla */}
    </PageLayout>
  )
}
```

Afegeix la prop `description` quan la pantalla necessiti una instrucció o un context breu. La plantilla ja aplica el marge, la mida i la tipografia comuns.

La prop `account` d'`AppLayout` permet incorporar el selector d'usuari i l'enllaç al perfil al menú compartit.

## Com treballar

- Crea una branca `feature/#<ref>-<descripcio>` des de `dev`.
- Obre una PR cap a `dev`; cal l'aprovació d'un altre membre de l'equip abans de fer merge.
- Integra `dev` a `main` només per a entregues.
