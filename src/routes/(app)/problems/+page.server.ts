import { TOPICS, TRACKS, type Track } from '#lib/catalog/index.js';
import { getActivities, getAttempts, getProblems } from '#lib/server/data.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { supabase } }) => {
	const [problems, attempts, activities] = await Promise.all([getProblems(supabase), getAttempts(supabase), getActivities(supabase)]);
	const started = new Set(activities.map((a) => a.problem_id));
	const outcomes = new Map(attempts.map((a) => [a.problem_id, a.outcome]));

	const q = (url.searchParams.get('q') ?? '').trim();
	const status = url.searchParams.get('status') ?? '';
	const wanted = url.searchParams.get('track') ?? '';
	const tab: Track | 'custom' = wanted === 'custom' || Object.hasOwn(TRACKS, wanted) ? (wanted as Track | 'custom') : 'algorithms';

	const askedTopic = url.searchParams.get('topic') ?? '';
	const topic = !q && tab !== 'custom' && TOPICS[tab].includes(askedTopic) ? askedTopic : '';

	const inTab = (key: string) => problems.filter((p) => (key === 'custom' ? p.custom : p.track === key));
	const tabs = [...Object.entries(TRACKS), ['custom', 'Your own']].map(([key, label]) => {
		const list = inTab(key);
		return { key, label, total: list.length, done: list.filter((p) => outcomes.has(p.id)).length };
	});

	const topics = tab === 'custom' ? [] : TOPICS[tab].map((name) => {
		const list = inTab(tab).filter((p) => p.topic === name);
		return { name, total: list.length, done: list.filter((p) => outcomes.has(p.id)).length };
	});

	// Search covers every track.
	const needle = q.toLowerCase();
	const rows = (q ? problems.filter((p) => `${p.title} ${p.number ?? ''}`.toLowerCase().includes(needle)) : inTab(tab).filter((p) => !topic || p.topic === topic))
		.map((p) => ({ id: p.id, title: p.title, level: p.level, track: p.track, topic: p.topic, custom: p.custom, outcome: outcomes.get(p.id), started: started.has(p.id) }))
		.filter((p) => status === 'new' ? !p.outcome && !p.started : status === 'unfinished' ? !p.outcome && p.started : status === 'solved' ? p.outcome : status === 'retry' ? p.outcome && p.outcome !== 'self' : true);

	return { q, status, tab, tabs, topic, topics, rows };
};
