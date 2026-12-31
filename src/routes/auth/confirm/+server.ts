import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

/** Tujuan kembali dari Google lewat Supabase. Tanpa kode berarti dibatalkan atau ditolak. */
export const GET: RequestHandler = async ({ url, locals: { supabase } }) => {
	const code = url.searchParams.get('code');
	const { error } = code ? await supabase.auth.exchangeCodeForSession(code) : { error: true };
	redirect(303, error ? '/masuk?gagal=1' : '/');
};
