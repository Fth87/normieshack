import { error } from '@sveltejs/kit';
import { catalog, LEVELS, TOPICS, TRACKS, type Level, type Problem, type Track } from '#lib/catalog/index.js';
import { addDays, firstReview, getFocus, isDay, monday, planDays, REVIEWS_PER_DAY, streaks, today, type Outcome } from '#lib/plan.js';

type Client = App.Locals['supabase'];

/** Return the data or show the error page, so empty data never means "failed to load". */
export function must<T>(result: { data: T; error: { message: string } | null }): NonNullable<T> {
	if (result.error || result.data === null) {
		console.error(result.error);
		error(503, 'Your data could not be loaded from Supabase.');
	}
	return result.data as NonNullable<T>;
}

type CustomRow = { id: string; title: string; track: string; level: string; topic: string | null; url: string | null; prompt: string };
const fromRow = (row: CustomRow): Problem => ({
	id: row.id,
	title: row.title,
	track: row.track as Track,
	level: row.level as Level,
	topic: row.topic ?? undefined,
	url: row.url ?? undefined,
	prompt: row.prompt || undefined,
	custom: true
});

export async function getProblems(supabase: Client): Promise<Problem[]> {
	const rows = must(await supabase.from('custom_problems').select('id, title, track, level, topic, url, prompt').order('created_at'));
	return [...catalog, ...rows.map(fromRow)];
}

export async function getProblem(supabase: Client, id: string): Promise<Problem> {
	const problem = (await getProblems(supabase)).find((p) => p.id === id);
	if (!problem) error(404, 'This problem does not exist.');
	return problem;
}

export const getAttempts = async (supabase: Client) => must(await supabase.from('attempts').select('*').order('solved_on'));

// shortcut: Supabase caps a request at 1,000 rows, add paging once the history passes about 3 years.
export const getActivities = async (supabase: Client) =>
	must(await supabase.from('activities').select('day, problem_id, minutes, study_minutes, outcome, created_at').order('day', { ascending: false }).order('created_at', { ascending: false }));

export function parseProblem(data: FormData) {
	const text = (name: string) => String(data.get(name) ?? '').trim();
	const values = { title: text('title'), track: text('track'), level: text('level'), topic: text('topic'), url: text('url'), prompt: text('prompt') };
	const errors: { title?: string; url?: string; prompt?: string } = {};
	if (!values.title) errors.title = 'Enter a title.';
	else if (values.title.length > 200) errors.title = 'The title can have at most 200 characters.';
	if (values.url && !(URL.canParse(values.url) && /^https?:\/\//.test(values.url) && values.url.length <= 2000))
		errors.url = 'The link must start with http:// or https://.';
	if (values.prompt.length > 20000) errors.prompt = 'The description can have at most 20,000 characters.';
	if (!Object.hasOwn(TRACKS, values.track) || !Object.hasOwn(LEVELS, values.level)) error(400, 'Unknown track or level.');
	// Without JavaScript the list shows topics of every track, so drop one that does not fit.
	if (!TOPICS[values.track as Track].includes(values.topic)) values.topic = '';
	return { values, errors, row: { ...values, topic: values.topic || null, url: values.url || null }, valid: Object.keys(errors).length === 0 };
}

type DocNode = { type?: string; text?: string; content?: DocNode[] };
const firstCode = (node: DocNode): string | undefined =>
	node.type === 'codeBlock'
		? node.content?.map((child) => child.text ?? '').join('')
		: node.content?.reduce<string | undefined>((found, child) => found ?? firstCode(child), undefined);

type Activity = Awaited<ReturnType<typeof getActivities>>[number];

/** Add the problem and a solution excerpt to each activity for the feed cards. */
export async function buildFeed(supabase: Client, problems: Problem[], activities: Activity[]) {
	const byId = new Map(problems.map((p) => [p.id, p]));
	const shown = activities.filter((a) => byId.has(a.problem_id));
	const ids = [...new Set(shown.map((a) => a.problem_id))];
	const notes = ids.length ? must(await supabase.from('notes').select('problem_id, excerpt, content').in('problem_id', ids)) : [];
	const solutions = new Map(notes.map((n) => [n.problem_id, n]));
	return shown.map((a) => {
		const { id, title, track, level } = byId.get(a.problem_id)!;
		const note = solutions.get(id);
		const code = note && firstCode(note.content as DocNode)?.split('\n').slice(0, 8).join('\n');
		return { ...a, id, title, track, level, code: code || undefined, excerpt: note?.excerpt };
	});
}
export type FeedItem = Awaited<ReturnType<typeof buildFeed>>[number];

/** Content of one calendar circle: finished problems come first. */
export function dayActivity(activities: Activity[], byId: Map<string, Problem>, day: string) {
	const list = activities.filter((a) => a.day === day);
	const main = list.find((a) => a.outcome) ?? list.at(0);
	return main && { track: byId.get(main.problem_id)?.track ?? ('algorithms' as Track), done: !!main.outcome };
}

/** Everything about today: plan, reviews, unfinished problems, streaks, and the latest activities. */
export async function getHome(supabase: Client) {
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
}

type Save = { problem_id: string; day: string; minutes: number | null; study_minutes: number | null; outcome: Outcome | null; key_idea: string };

/** Save one day of practice and the review schedule. `from` is the old date when an activity moves. Returns null when saving failed. */
export async function saveActivity(supabase: Client, { key_idea, ...activity }: Save, from = '') {
	const { problem_id, day, outcome } = activity;
	if ((await supabase.from('activities').upsert(activity)).error) return null;

	const old = must(await supabase.from('attempts').select('outcome, solved_on, step, next_review').eq('problem_id', problem_id)).at(0);
	if (outcome && (!old || old.solved_on <= day || old.solved_on === from)) {
		// Editing only the text does not restart the review schedule.
		const schedule =
			old?.outcome === outcome && old.solved_on === day
				? { step: old.step, next_review: old.next_review }
				: firstReview(outcome, day);
		if ((await supabase.from('attempts').upsert({ problem_id, outcome, key_idea, solved_on: day, ...schedule })).error) return null;
	} else if (!outcome && old && (old.solved_on === day || old.solved_on === from)) {
		if ((await supabase.from('attempts').delete().eq('problem_id', problem_id)).error) return null;
	}

	// The date changed, so move the activity away from the old date.
	if (isDay(from) && from !== day) {
		if ((await supabase.from('activities').delete().eq('problem_id', problem_id).eq('day', from)).error) return null;
	}
	// Just finished, not an edit of an earlier result.
	return { finished: !!outcome && old?.solved_on !== day && old?.solved_on !== from };
}
