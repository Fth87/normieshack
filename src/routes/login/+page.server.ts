import { PUBLIC_SUPABASE_URL } from '$app/env/public';
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.userId) redirect(303, '/');
	return { failed: url.searchParams.has('failed') };
};

export const actions: Actions = {
	google: async ({ url, locals: { supabase } }) => {
		const { data, error } = await supabase.auth.signInWithOAuth({
			provider: 'google',
			options: { redirectTo: `${url.origin}/auth/confirm` }
		});
		if (error) return fail(500, { failed: true });
		redirect(303, data.url, { external: [PUBLIC_SUPABASE_URL] });
	},
	logout: async ({ locals: { supabase } }) => {
		await supabase.auth.signOut({ scope: 'local' });
		redirect(303, '/login');
	}
};
