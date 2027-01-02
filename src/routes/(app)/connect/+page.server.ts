import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { supabase } }) => {
	const { data, error } = await supabase.auth.oauth.listGrants();
	if (error) console.error(error);
	return {
		address: `${url.origin}/mcp`,
		apps: data?.map((grant) => ({ id: grant.client.id, name: grant.client.name, since: grant.granted_at.slice(0, 10) })) ?? null
	};
};

export const actions: Actions = {
	disconnect: async ({ request, locals: { supabase } }) => {
		const { error } = await supabase.auth.oauth.revokeGrant({ clientId: String((await request.formData()).get('id')) });
		if (error) return fail(503, { message: "The app wasn't disconnected. Try again." });
		return { message: 'Disconnected.' };
	}
};
