import { fail } from '@sveltejs/kit';
import { addDays, getFocus, monday, nextReview, planDays, REVIEWS_PER_DAY, streaks, today } from '#lib/plan.js';
import { buildFeed, dayActivity, getActivities, getAttempts, getProblems, must } from '#lib/server/data.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals: { supabase } }) => {
	const [problems, attempts, activities] = await Promise.all([getProblems(supabase), getAttempts(supabase), getActivities(supabase)]);
	const now = today();
	const byId = new Map(problems.map((p) => [p.id, p]));
	const solved = new Set(attempts.map((a) => a.problem_id));

	const pick = (ids: string[]) => [...new Set(ids)].flatMap((id) => byId.get(id) ?? []);
	const todayIds = activities.filter((a) => a.day === now).map((a) => a.problem_id);
	const unfinished = pick(activities.map((a) => a.problem_id)).filter((p) => !solved.has(p.id));

	const reviewedToday = attempts.filter((a) => a.reviewed_on.includes(now)).length;
	const reviews = attempts
		.filter((a) => a.next_review && a.next_review <= now && byId.has(a.problem_id))
		.sort((a, b) => a.next_review!.localeCompare(b.next_review!))
		.slice(0, Math.max(0, REVIEWS_PER_DAY - reviewedToday))
		.map((a) => ({ problem: byId.get(a.problem_id)!, keyIdea: a.key_idea }));

	// Started problems are listed under "Not finished", so they are not recommended again.
	const skip = new Set([...solved, ...unfinished.map((p) => p.id)]);
	const active = todayIds.length > 0;
	const week = Array.from({ length: 7 }, (_, i) => addDays(monday(now), i));
	return {
		now,
		current: unfinished.find((p) => todayIds.includes(p.id)),
		solvedToday: pick(todayIds).filter((p) => solved.has(p.id)),
		unfinished,
		reviews,
		active,
		plan: planDays(problems, skip, active ? addDays(now, 1) : now, active ? 5 : 6, getFocus(problems, attempts, activities, now)),
		streak: streaks(activities.map((a) => a.day), now),
		week: week.map((day) => ({ day, activity: dayActivity(activities, byId, day) })),
		counts: { activities: activities.length, solved: solved.size },
		feed: await buildFeed(supabase, problems, activities.slice(0, 10))
	};
};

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
