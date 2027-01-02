import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '$app/env/public';
import { createMcpHandler, OAuthError, OAuthErrorCode, requireBearerAuth } from '@modelcontextprotocol/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '#lib/database.types.js';
import { createMcpServer } from '#lib/server/mcp.js';
import type { RequestHandler } from './$types';

/** MCP endpoint for AI apps. They log in through Supabase, after the person allows it on /oauth/consent. */
export const fallback: RequestHandler = async ({ request, url, locals }) => {
	const auth = await requireBearerAuth({
		resourceMetadataUrl: `${url.origin}/.well-known/oauth-protected-resource/mcp`,
		verifier: {
			async verifyAccessToken(token) {
				const { data } = await locals.supabase.auth.getClaims(token);
				// Only tokens given to a connected app have a client_id. Browser sessions do not belong here.
				const clientId = data?.claims.client_id;
				if (typeof clientId !== 'string') throw new OAuthError(OAuthErrorCode.InvalidToken, 'Invalid token');
				return { token, clientId, scopes: [], expiresAt: data!.claims.exp };
			}
		}
	})(request);
	if (auth instanceof Response) return auth;

	const supabase = createClient<Database>(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, { accessToken: async () => auth.token });
	return createMcpHandler(() => createMcpServer(supabase, url.origin)).fetch(request, { authInfo: auth });
};
