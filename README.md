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

## Usuaris de demo

Copia `.env.example` a `.env.local` i omple les sis variables amb els IDs i les claus de `pg`, `dhh` i `matz` de la base de dades que fa servir l'API. Des del repositori Rails i amb les dades de demo creades, executa:

```sh
bin/rails runner 'User.where(username: %w[pg dhh matz]).each { |u| puts [u.username, u.id, u.api_key].join(" ") }'
```

Cada línia mostra `username id api_key`. Copia l'ID i la clau junts a les variables `VITE_DEMO_<USUARI>_ID` i `VITE_DEMO_<USUARI>_KEY` corresponents. Els IDs han de ser enters positius diferents i totes les claus han de tenir valor. Si la configuració falta o és invàlida, el client mostra a pantalla els noms de les variables que cal revisar, sense mostrar-ne els valors.

`.env.local` queda exclòs de Git. Les variables `VITE_*` s'inclouen al bundle i són visibles al navegador: **no són secretes** i només s'hi han de posar claus de comptes de demo. Reinicia Vite després de modificar-les; si publiques un build, cal tornar-lo a generar.

## Comprovacions

Executa `npm run lint`, `npm run build` i `npm test`. Els tests utilitzen `node:test` i dades fictícies, sense necessitar claus reals ni una API en marxa. `src/componentTests.test.js` carrega els fitxers `.test.jsx` a través de Vite, ja instal·lat, i React els renderitza a HTML amb `react-dom/server`. Aquestes proves comproven el marcatge i els efectes del callback de selecció; la interacció completa i l'actualització visual s'han de provar al navegador.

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
