import { error, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

const EXPIRED = 'This request expired or was already used. Connect again from your AI app.';

/** Supabase sends people here when an AI app asks for access to their account. */
export const load: PageServerLoad = async ({ url, setHeaders, locals: { supabase, profile } }) => {
	// Another site must not show this page in a frame and trick people into pressing Allow.
	setHeaders({ 'x-frame-options': 'DENY' });
	const { data } = await supabase.auth.oauth.getAuthorizationDetails(url.searchParams.get('authorization_id') ?? '');
	if (!data) error(400, EXPIRED);
	// Already allowed before.
	if (!('authorization_id' in data)) redirect(303, data.redirect_url, { external: true });
	return { app: data.client.name, returnsTo: new URL(data.redirect_uri).host || data.redirect_uri, email: profile.email };
};

const decide = (allow: boolean): Actions[string] => async ({ url, locals: { supabase } }) => {
	const id = url.searchParams.get('authorization_id') ?? '';
	const options = { skipBrowserRedirect: true };
	const { data } = allow ? await supabase.auth.oauth.approveAuthorization(id, options) : await supabase.auth.oauth.denyAuthorization(id, options);
	if (!data) error(400, EXPIRED);
	redirect(303, data.redirect_url, { external: true });
};

export const actions: Actions = { allow: decide(true), deny: decide(false) };
