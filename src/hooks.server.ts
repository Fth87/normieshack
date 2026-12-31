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
				// setHeaders menolak header yang sama dua kali dalam satu permintaan.
				if (!headersSent) event.setHeaders(headers);
				headersSent = true;
			}
		}
	});

	// getClaims memverifikasi JWT, getSession tidak.
	const { data } = await event.locals.supabase.auth.getClaims();
	event.locals.userId = data?.claims.sub ?? null;
	event.locals.name = data?.claims.email?.split('@')[0] ?? '';

	const { pathname } = event.url;
	const open = pathname === '/masuk' || pathname.startsWith('/auth/');
	if (!event.locals.userId && !open) {
		if (pathname.startsWith('/api/')) return new Response('Belum masuk', { status: 401 });
		redirect(303, '/masuk');
	}

	return resolve(event, {
		filterSerializedResponseHeaders: (name) => name === 'content-range' || name === 'x-supabase-api-version'
	});
};
