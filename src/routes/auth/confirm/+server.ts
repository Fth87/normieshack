import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

/** Where Google sends people back, through Supabase. No code means cancelled or denied. */
export const GET: RequestHandler = async ({ url, cookies, locals: { supabase } }) => {
	const code = url.searchParams.get('code');
	const { error } = code ? await supabase.auth.exchangeCodeForSession(code) : { error: true };
	if (error) redirect(303, '/login?failed=1');
	const next = cookies.get('next') ?? '/';
	cookies.delete('next', { path: '/' });
	// Cookies can be edited, so only return to the page that sets this one.
	redirect(303, next.startsWith('/oauth/consent?') ? next : '/');
};
