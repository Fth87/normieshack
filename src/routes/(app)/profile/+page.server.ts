import { LEVELS, TRACKS } from '#lib/catalog/index.js';
import { addDays, monday, streaks, today, topicStats } from '#lib/plan.js';
import { dayActivity, getActivities, getAttempts, getProblems } from '#lib/server/data.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { supabase } }) => {
	const [problems, attempts, activities] = await Promise.all([getProblems(supabase), getAttempts(supabase), getActivities(supabase)]);
	const now = today();
	const asked = url.searchParams.get('month') ?? '';
	const month = /^20\d\d-(0[1-9]|1[0-2])$/.test(asked) ? asked : now.slice(0, 7);
	const wanted = url.searchParams.get('track') ?? '';
	const track = Object.hasOwn(TRACKS, wanted) ? wanted : '';
	const byId = new Map(problems.map((p) => [p.id, p]));
	const solved = new Set(attempts.map((a) => a.problem_id));

	const counted = track ? activities.filter((a) => byId.get(a.problem_id)?.track === track) : activities;
	const weeks = Array.from({ length: 12 }, (_, i) => {
		const start = addDays(monday(now), (i - 11) * 7);
		const list = counted.filter((a) => a.day >= start && a.day <= addDays(start, 6));
		return { start, count: list.length, minutes: list.reduce((sum, a) => sum + (a.minutes ?? 0) + (a.study_minutes ?? 0), 0) };
	});
	const days = [...new Set(activities.map((a) => a.day).filter((day) => day.startsWith(month)))];

	return {
		now,
		month,
		track,
		weeks,
		streak: streaks(activities.map((a) => a.day), now),
		days: Object.fromEntries(days.map((day) => [day, dayActivity(activities, byId, day)])),
		topics: topicStats(problems, attempts, activities, now),
		// Fastest among the problems solved without help.
		records: Object.entries(LEVELS).flatMap(([level, label]) => {
			const best = activities
				.filter((a) => a.outcome === 'self' && a.minutes && byId.get(a.problem_id)?.level === level)
				.sort((a, b) => a.minutes! - b.minutes!)
				.at(0);
			return best ? { label, minutes: best.minutes!, id: best.problem_id, title: byId.get(best.problem_id)!.title } : [];
		}),
		upcoming: attempts
			.filter((a) => a.next_review && byId.has(a.problem_id))
			.sort((a, b) => a.next_review!.localeCompare(b.next_review!))
			.slice(0, 6)
			.map((a) => ({ id: a.problem_id, title: byId.get(a.problem_id)!.title, day: a.next_review! })),
		tracks: Object.entries(TRACKS).map(([key, label]) => {
			const list = problems.filter((p) => p.track === key);
			return { key, label, total: list.length, done: list.filter((p) => solved.has(p.id)).length };
		})
	};
};
