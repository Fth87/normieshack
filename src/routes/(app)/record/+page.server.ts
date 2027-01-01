import { getFocus, planDays, today } from '#lib/plan.js';
import { getActivities, getAttempts, getProblems } from '#lib/server/data.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals: { supabase } }) => {
	const [problems, attempts, activities] = await Promise.all([getProblems(supabase), getAttempts(supabase), getActivities(supabase)]);
	const now = today();
	const solved = new Set(attempts.map((a) => a.problem_id));
	const started = new Set(activities.map((a) => a.problem_id));
	return {
		unfinished: problems.filter((p) => started.has(p.id) && !solved.has(p.id)),
		recommended: planDays(problems, new Set([...solved, ...started]), now, 1, getFocus(problems, attempts, activities, now)).at(0)?.problem
	};
};
