import type { Problem, Track } from './catalog';

// shortcut: every date uses Jakarta time, store a time zone per account once someone uses the app elsewhere.
const ZONE = 'Asia/Jakarta';
export const today = (now = new Date()) =>
	new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(now);

export function addDays(day: string, n: number) {
	const date = new Date(`${day}T00:00:00Z`);
	date.setUTCDate(date.getUTCDate() + n);
	return date.toISOString().slice(0, 10);
}

export const weekday = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay();

/** Monday of the same week. */
export const monday = (day: string) => addDays(day, -((weekday(day) + 6) % 7));

export const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;

export const formatMinutes = (minutes: number) =>
	minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;

export const formatDay = (day: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) =>
	new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));

export const OUTCOMES = { self: 'Solved on my own', hint: 'Needed a hint', solution: 'Read the solution' } as const;
export type Outcome = keyof typeof OUTCOMES;

// Reviews get further apart. Problems solved without help start at 14 days.
const INTERVALS = [3, 14, 45];
export const REVIEWS_PER_DAY = 3;

export function firstReview(outcome: Outcome, day: string) {
	const step = outcome === 'self' ? 1 : 0;
	return { step, next_review: addDays(day, INTERVALS[step]) as string | null };
}

export function nextReview(step: number, remembered: boolean, day: string) {
	const next = remembered ? step + 1 : 0;
	return { step: next, next_review: next < INTERVALS.length ? addDays(day, INTERVALS[next]) : null };
}

/** Consecutive days, and consecutive weeks with at least one activity. */
export const streaks = (days: string[], now: string) => ({
	daily: run(days, now, 1),
	weekly: run(days.map(monday), monday(now), 7)
});

/** A streak is not broken until the current day or week is over. */
function run(dates: string[], now: string, step: number) {
	const active = new Set(dates);
	let current = 0;
	for (let day = active.has(now) ? now : addDays(now, -step); active.has(day); day = addDays(day, -step)) current++;
	let longest = 0;
	let length = 0;
	let previous = '';
	for (const day of [...active].sort()) {
		length = previous && addDays(previous, step) === day ? length + 1 : 1;
		longest = Math.max(longest, length);
		previous = day;
	}
	return { current, longest };
}

// Index 0 is Sunday.
export const ROTATION: Track[] = ['theory', 'algorithms', 'sql', 'algorithms', 'ml', 'algorithms', 'rag'];

/** One problem per day starting at `from`. Your own problems come first within their track. */
export function planDays(problems: Problem[], done: Set<string>, from: string, days: number) {
	const queue = problems
		.filter((p) => !done.has(p.id))
		.sort((a, b) => Number(b.custom ?? false) - Number(a.custom ?? false));
	const plan: { day: string; problem: Problem }[] = [];
	for (let i = 0; i < days && queue.length; i++) {
		const day = addDays(from, i);
		const wanted = queue.findIndex((p) => p.track === ROTATION[weekday(day)]);
		plan.push({ day, problem: queue.splice(Math.max(wanted, 0), 1)[0] });
	}
	return plan;
}
