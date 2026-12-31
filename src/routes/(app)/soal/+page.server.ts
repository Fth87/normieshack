import { TRACKS, type Track } from '#lib/catalog/index.js';
import { getActivities, getAttempts, getProblems } from '#lib/server/data.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { supabase } }) => {
	const [problems, attempts, activities] = await Promise.all([getProblems(supabase), getAttempts(supabase), getActivities(supabase)]);
	const started = new Set(activities.map((a) => a.problem_id));
	const outcomes = new Map(attempts.map((a) => [a.problem_id, a.outcome]));

	const q = (url.searchParams.get('q') ?? '').trim();
	const status = url.searchParams.get('status') ?? '';
	const wanted = url.searchParams.get('jenis') ?? '';
	const tab: Track | 'sendiri' = wanted === 'sendiri' || Object.hasOwn(TRACKS, wanted) ? (wanted as Track | 'sendiri') : 'algoritma';

	const inTab = (key: string) => problems.filter((p) => (key === 'sendiri' ? p.custom : p.track === key));
	const tabs = [...Object.entries(TRACKS), ['sendiri', 'Soal sendiri']].map(([key, label]) => {
		const list = inTab(key);
		return { key, label, total: list.length, done: list.filter((p) => outcomes.has(p.id)).length };
	});

	// Pencarian berlaku untuk semua jenis.
	const needle = q.toLowerCase();
	const rows = (q ? problems.filter((p) => `${p.title} ${p.number ?? ''}`.toLowerCase().includes(needle)) : inTab(tab))
		.map((p) => ({ id: p.id, title: p.title, level: p.level, track: p.track, topic: p.topic, custom: p.custom, outcome: outcomes.get(p.id), started: started.has(p.id) }))
		.filter((p) => status === 'belum' ? !p.outcome && !p.started : status === 'berjalan' ? !p.outcome && p.started : status === 'selesai' ? p.outcome : status === 'ulang' ? p.outcome && p.outcome !== 'self' : true);

	return { q, status, tab, tabs, rows };
};
