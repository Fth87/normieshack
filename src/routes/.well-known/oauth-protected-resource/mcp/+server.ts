import { PUBLIC_SUPABASE_URL } from '$app/env/public';
import type { RequestHandler } from './$types';

/** Tells AI apps where to log in for /mcp (RFC 9728). */
export const GET: RequestHandler = ({ url }) =>
	Response.json({
		resource: `${url.origin}/mcp`,
		resource_name: 'normieshack',
		authorization_servers: [`${PUBLIC_SUPABASE_URL}/auth/v1`],
		scopes_supported: ['email'],
		bearer_methods_supported: ['header']
	});
