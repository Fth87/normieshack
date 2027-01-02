import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '$app/env/public';
import { createServerClient } from '@supabase/ssr';
import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';

export const handle: Handle = async ({ event, resolve }) => {
	let headersSent = false;
	event.locals.supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
		cookies: {
			getAll: () => event.cookies.getAll(),
			setAll: (cookies, headers) => {
				for (const { name, value, options } of cookies) {
					event.cookies.set(name, value, { ...options, path: '/' });
				}
				// setHeaders rejects the same header twice in one request.
				if (!headersSent) event.setHeaders(headers);
				headersSent = true;
			}
		}
	});

	// getClaims verifies the JWT, getSession does not.
	const { data } = await event.locals.supabase.auth.getClaims();
	event.locals.userId = data?.claims.sub ?? null;
	// Name and photo from Google. For display only, because account owners can edit user_metadata.
	const { full_name, avatar_url } = data?.claims.user_metadata ?? {};
	const email = data?.claims.email ?? '';
	event.locals.profile = { name: full_name || email.split('@')[0], email, photo: avatar_url };

	const { pathname } = event.url;
	const open = ['/login', '/mcp'].includes(pathname) || pathname.startsWith('/auth/') || pathname.startsWith('/.well-known/');
	if (!event.locals.userId && !open) {
		if (pathname.startsWith('/api/')) return new Response('Not logged in', { status: 401 });
		// Google sends people to /auth/confirm, which brings them back to the AI app's request.
		if (pathname === '/oauth/consent') event.cookies.set('next', pathname + event.url.search, { path: '/', maxAge: 600 });
		redirect(303, '/login');
	}

	return resolve(event, {
		filterSerializedResponseHeaders: (name) => name === 'content-range' || name === 'x-supabase-api-version'
	});
};
