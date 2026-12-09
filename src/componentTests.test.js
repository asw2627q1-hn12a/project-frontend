import { fileURLToPath } from "node:url";
import { after, describe } from "node:test";
import { createServer } from "vite";

// Node descobreix aquest .test.js; Vite transforma els tests i components JSX.
describe("Components JSX", async () => {
  const server = await createServer({
    configFile: false,
    root: fileURLToPath(new URL("../", import.meta.url)),
    server: { middlewareMode: true, hmr: false, watch: null },
    oxc: { jsx: { runtime: "automatic" } },
    optimizeDeps: { noDiscovery: true },
  });

  after(() => server.close());

  await server.ssrLoadModule("/src/context/CurrentUserProvider.test.jsx");
  await server.ssrLoadModule("/src/components/UserSelector.test.jsx");
  await server.ssrLoadModule("/src/components/SubmissionRow.test.jsx");
  await server.ssrLoadModule("/src/components/SubmissionList.test.jsx");
  await server.ssrLoadModule("/src/components/RequestState.test.jsx");
  await server.ssrLoadModule("/src/components/VoteButton.test.jsx");
  await server.ssrLoadModule("/src/components/FavoriteButton.test.jsx");
  await server.ssrLoadModule("/src/components/HideButton.test.jsx");
  await server.ssrLoadModule("/src/components/CommentTree.test.jsx");
  await server.ssrLoadModule("/src/components/CommentForm.test.jsx");
  await server.ssrLoadModule("/src/components/ProfileImages.test.jsx");
  await server.ssrLoadModule("/src/components/ProfileNav.test.jsx");
  await server.ssrLoadModule("/src/pages/ProfileListPage.test.jsx");
  await server.ssrLoadModule("/src/pages/ProfilePage.test.jsx");
  await server.ssrLoadModule("/src/App.test.jsx");
});
