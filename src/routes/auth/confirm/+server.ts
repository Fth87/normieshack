import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

/** Where Google sends people back, through Supabase. No code means cancelled or denied. */
export const GET: RequestHandler = async ({ url, locals: { supabase } }) => {
	const code = url.searchParams.get('code');
	const { error } = code ? await supabase.auth.exchangeCodeForSession(code) : { error: true };
	redirect(303, error ? '/login?failed=1' : '/');
};
