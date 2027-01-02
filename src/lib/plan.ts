import { TARGET_MINUTES, type Problem, type Track } from './catalog';

// shortcut: every date uses Jakarta time, store a time zone per account once someone uses the app elsewhere.
const ZONE = 'Asia/Jakarta';
export const today = (now = new Date()) =>
	new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(now);

/** A real date that is not in the future. */
export const isDay = (value: string) => /^20\d\d-(0[1-9]|1[0-2])-\d\d$/.test(value) && !Number.isNaN(Date.parse(value)) && value <= today();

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

const topicKey = (p: { track: Track; topic?: string }) => `${p.track}/${p.topic}`;
const RECENT = 6;

type Result = { problem_id: string; outcome: string; solved_on: string };
type Session = { problem_id: string; day: string; minutes: number | null };

/**
 * How each practiced topic is going, weakest first. A problem went well when it was solved without help within the target time.
 * `activities` must be newest first. Today's unfinished problems do not count yet.
 */
export function topicStats(problems: Problem[], attempts: Result[], activities: Session[], now: string) {
	const byId = new Map(problems.map((p) => [p.id, p]));
	const results = new Map(attempts.map((a) => [a.problem_id, a]));
	const topics = new Map<string, { track: Track; topic: string; well: boolean[] }>();
	const seen = new Set<string>();
	for (const { problem_id, day } of activities) {
		const problem = byId.get(problem_id);
		const result = results.get(problem_id);
		if (!problem?.topic || seen.has(problem_id)) continue;
		seen.add(problem_id);
		if (!result && day === now) continue;
		const key = topicKey(problem);
		if (!topics.has(key)) topics.set(key, { track: problem.track, topic: problem.topic, well: [] });
		const minutes = result && activities.find((a) => a.problem_id === problem_id && a.day === result.solved_on)?.minutes;
		topics.get(key)!.well.push(result?.outcome === 'self' && (minutes ?? 0) <= TARGET_MINUTES[problem.level]);
	}
	return [...topics.values()]
		.map(({ track, topic, well }) => {
			const recent = well.slice(0, RECENT);
			const good = recent.filter(Boolean).length;
			const status = recent.length < 2 ? 'unsure' : good * 2 <= recent.length ? 'weak' : 'good';
			return { track, topic, good, total: recent.length, status: status as 'weak' | 'good' | 'unsure' };
		})
		.sort((a, b) => Number(b.status === 'weak') - Number(a.status === 'weak') || a.good / a.total - b.good / b.total || b.total - a.total);
}

/** Weak topics, and the topic practiced last in each track. */
export function getFocus(problems: Problem[], attempts: Result[], activities: Session[], now: string) {
	const byId = new Map(problems.map((p) => [p.id, p]));
	const last: Partial<Record<Track, string>> = {};
	for (const { problem_id } of activities) {
		const problem = byId.get(problem_id);
		if (problem?.topic) last[problem.track] ??= topicKey(problem);
	}
	return { weak: new Set(topicStats(problems, attempts, activities, now).filter((t) => t.status === 'weak').map(topicKey)), last };
}

/**
 * One problem per day starting at `from`. Your own problems come first within their track, then weak topics at the same level.
 * A weak topic is never picked twice in a row within its track, so other topics still get their turn.
 */
export function planDays(problems: Problem[], done: Set<string>, from: string, days: number, focus: Partial<ReturnType<typeof getFocus>> = {}) {
	const queue = problems
		.filter((p) => !done.has(p.id))
		.sort((a, b) => Number(b.custom ?? false) - Number(a.custom ?? false));
	const last = { ...focus.last };
	const isWeak = (p: Problem) => focus.weak?.has(topicKey(p)) ?? false;
	const plan: { day: string; problem: Problem; weak: boolean }[] = [];
	for (let i = 0; i < days && queue.length; i++) {
		const day = addDays(from, i);
		const track = queue.filter((p) => p.track === ROTATION[weekday(day)]);
		const list = track.length ? track : queue;
		const same = list.filter((p) => !p.custom && p.level === list[0].level);
		const repeats = (p: Problem) => last[p.track] === topicKey(p);
		const problem = list[0].custom
			? list[0]
			: (same.find((p) => isWeak(p) && !repeats(p)) ?? same.find((p) => !(isWeak(p) && repeats(p))) ?? list[0]);
		queue.splice(queue.indexOf(problem), 1);
		if (problem.topic) last[problem.track] = topicKey(problem);
		plan.push({ day, problem, weak: isWeak(problem) });
	}
	return plan;
}
