import { fail } from '@sveltejs/kit';
import { nextReview, today } from '#lib/plan.js';
import { getHome, must } from '#lib/server/data.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals: { supabase } }) => getHome(supabase);

export const actions: Actions = {
	review: async ({ request, locals: { supabase, userId } }) => {
		const data = await request.formData();
		const id = String(data.get('id'));
		const now = today();
		const attempt = must(await supabase.from('attempts').select('step, reviewed_on').eq('problem_id', id).single());
		if (attempt.reviewed_on.includes(now)) return;
		const { error } = await supabase
			.from('attempts')
			.update({ ...nextReview(attempt.step, data.get('result') === 'remembered', now), reviewed_on: [...attempt.reviewed_on, now] })
			.eq('user_id', userId!)
			.eq('problem_id', id);
		if (error) return fail(503, { message: "Your answer wasn't saved. Press it again." });
	}
};
