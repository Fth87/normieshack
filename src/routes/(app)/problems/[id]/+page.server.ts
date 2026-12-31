import { fail } from '@sveltejs/kit';
import { today } from '#lib/plan.js';
import { getProblem, must } from '#lib/server/data.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { supabase } }) => {
	const now = today();
	const [problem, attempts, notes, activities] = await Promise.all([
		getProblem(supabase, params.id),
		supabase.from('attempts').select('*').eq('problem_id', params.id),
		supabase.from('notes').select('id, title, content, updated_at').eq('problem_id', params.id),
		supabase.from('activities').select('day, minutes, study_minutes').eq('problem_id', params.id)
	]);
	const sessions = must(activities);
	return {
		problem,
		attempt: must(attempts).at(0),
		note: must(notes).at(0),
		activeToday: sessions.some((a) => a.day === now),
		minutes: sessions.reduce((sum, a) => sum + (a.minutes ?? 0) + (a.study_minutes ?? 0), 0)
	};
};

export const actions: Actions = {
	start: async ({ params, locals: { supabase } }) => {
		await getProblem(supabase, params.id);
		const { error } = await supabase.from('activities').upsert({ problem_id: params.id, day: today() }, { ignoreDuplicates: true });
		if (error) return fail(503, { message: "Today isn't recorded yet. The timer keeps running, and the day is recorded when you save." });
	}
};
