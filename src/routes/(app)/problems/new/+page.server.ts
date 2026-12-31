import { fail, redirect } from '@sveltejs/kit';
import { parseProblem } from '#lib/server/data.js';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, locals: { supabase } }) => {
		const { values, errors, row, valid } = parseProblem(await request.formData());
		if (!valid) return fail(400, { values, errors, message: '' });
		const { data, error } = await supabase.from('custom_problems').insert(row).select('id').single();
		if (error) return fail(503, { values, errors, message: "The problem wasn't saved. Your text is still here, so try saving again." });
		redirect(303, `/problems/${data.id}`);
	}
};
