// Serves the app at normieshack.pages.dev by forwarding every request to the Worker.
// The Pages project has a service binding named APP that points to the normieshack Worker,
// so `pnpm run deploy` updates both addresses. Only redeploy this file after changing it:
// pnpm exec cf pages deployments create normieshack --branch main --manifest '{}' --worker-js pages/_worker.js
export default {
	fetch: (request, env) => env.APP.fetch(request)
};
