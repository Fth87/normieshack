import { error } from '@sveltejs/kit';
import { streaks } from '#lib/plan.js';
import { getActivities, getProblem } from '#lib/server/data.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url, locals: { supabase } }) => {
	const [problem, activities] = await Promise.all([getProblem(supabase, params.id), getActivities(supabase)]);
	const day = url.searchParams.get('date') ?? '';
	const activity = activities.find((a) => a.problem_id === params.id && a.day === day);
	if (!activity) error(404, 'There is no activity on this date.');
	// The card shows the streak as it was on that day.
	const days = [...new Set(activities.map((a) => a.day).filter((d) => d <= day))];
	return {
		day,
		saved: url.searchParams.has('saved'),
		title: problem.title,
		track: problem.track,
		level: problem.level,
		outcome: activity.outcome,
		minutes: (activity.minutes ?? 0) + (activity.study_minutes ?? 0),
		streak: streaks(days, day),
		days: days.filter((d) => d.startsWith(day.slice(0, 4)))
	};
};
