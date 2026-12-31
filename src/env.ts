import { defineEnvVars } from '@sveltejs/kit/env';

// Both are safe to expose. Static values are inlined at build time, so the host needs no variables.
export const variables = defineEnvVars({
	PUBLIC_SUPABASE_URL: { public: true, static: true },
	PUBLIC_SUPABASE_PUBLISHABLE_KEY: { public: true, static: true }
});
