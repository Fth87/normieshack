import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

/** Tujuan tautan konfirmasi email dari Supabase. */
export const GET: RequestHandler = async ({ url, locals: { supabase } }) => {
	const code = url.searchParams.get('code');
	const { error } = code ? await supabase.auth.exchangeCodeForSession(code) : { error: true };
	redirect(303, error ? '/masuk?konfirmasi=1' : '/');
};
