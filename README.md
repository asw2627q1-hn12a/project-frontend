# project-frontend

Client web SPA de Hacker News amb React i Vite (JavaScript), per consumir l'API REST Rails amb la capçalera `X-API-Key`.

## Equip i enllaços

Equip hn12a: Vinyet Amorós, Martina Maldonado, Héctor Gutiérrez, Joel Novio i Marc Rodríguez.

- [Projecte Taiga](https://tree.taiga.io/project/hectorgutierrezz-assw2627q1_hn12a)
- [Frontend desplegat a Render](https://asw2627q1-hn12-frontend.onrender.com) des de la branca `main`. Consulta l’[historial de desplegaments a GitHub](https://github.com/asw2627q1-hn12a/project-frontend/deployments).
- [Frontend en local](http://localhost:5173) amb `npm run dev`.
- [API desplegada](https://asw2627q1-hn12-project.onrender.com/api) i [repositori del backend](https://github.com/asw2627q1-hn12a/project).

## Requisits

- Node.js 24 i npm (verificat amb Node.js 24.22.1).

## Instal·lació i desenvolupament

```sh
npm install
npm run dev
```

Obre l'URL local que mostra Vite al terminal (normalment `http://localhost:5173`). Per defecte, Vite envia les peticions `/api` al backend local a `http://localhost:3000`, que ha d'estar en marxa. Segueix el README del backend per configurar-lo i arrencar-lo.

Per canviar el destí del proxy local, configura `VITE_PROXY_TARGET` a `.env.local`. Per connectar directament amb una API desplegada, configura `VITE_API_BASE_URL` amb el seu origen, sense `/api` al final. Reinicia Vite després de canviar aquestes variables.

## Usuaris de demo

Copia `.env.example` a `.env.local` i omple les sis variables amb els IDs i les claus de `pg`, `dhh` i `matz` de la base de dades que fa servir l'API. Des del repositori Rails i amb les dades de demo creades, executa:

```sh
bin/rails runner 'User.where(username: %w[pg dhh matz]).each { |u| puts [u.username, u.id, u.api_key].join(" ") }'
```

Cada línia mostra `username id api_key`. Copia l'ID i la clau junts a les variables `VITE_DEMO_<USUARI>_ID` i `VITE_DEMO_<USUARI>_KEY` corresponents. Els IDs han de ser enters positius diferents i totes les claus han de tenir valor. Si la configuració falta o és invàlida, el client mostra a pantalla els noms de les variables que cal revisar, sense mostrar-ne els valors.

`.env.local` queda exclòs de Git. Les variables `VITE_*` s'inclouen al bundle i són visibles al navegador: **no són secretes** i només s'hi han de posar claus de comptes de demo. Reinicia Vite després de modificar-les; si publiques un build, cal tornar-lo a generar.

## Selector d'usuaris

El selector permet canviar entre els tres usuaris de demo sense iniciar sessió. En seleccionar-ne un, el client utilitza la seva clau API per a les peticions i torna a carregar les dades que depenen de l'usuari, com els vots i els favorits. La selecció es desa al navegador i es recupera en tornar a obrir l'aplicació, si l'emmagatzematge local està disponible.

## Vots

La fletxa ▲ permet votar submissions i comentaris d'altres usuaris. Després de votar, la fletxa s'amaga conservant el seu espai i apareix el botó `unvote` a la línia de detalls. Els punts i l'estat del vot s'actualitzen immediatament, sense recarregar la llista; si la petició falla, es recupera l'estat anterior i es mostra l'error. Un conflicte 409 resincronitza el vot amb l'API.

Els controls es poden activar amb el teclat. El focus passa entre la fletxa i `unvote`, i mentre la petició està pendent el control queda inactiu amb `aria-disabled`. Amagar una submission continua recarregant la llista.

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
