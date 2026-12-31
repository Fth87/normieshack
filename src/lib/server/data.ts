import { error } from '@sveltejs/kit';
import { catalog, LEVELS, TRACKS, type Level, type Problem, type Track } from '#lib/catalog/index.js';

type Client = App.Locals['supabase'];

/** Ambil data atau tampilkan halaman gagal, supaya data kosong tidak pernah berarti "gagal dimuat". */
export function must<T>(result: { data: T; error: { message: string } | null }): NonNullable<T> {
	if (result.error || result.data === null) {
		console.error(result.error);
		error(503, 'Data tidak bisa dimuat dari Supabase.');
	}
	return result.data as NonNullable<T>;
}

type CustomRow = { id: string; title: string; track: string; level: string; url: string | null; prompt: string };
const fromRow = (row: CustomRow): Problem => ({
	id: row.id,
	title: row.title,
	track: row.track as Track,
	level: row.level as Level,
	url: row.url ?? undefined,
	prompt: row.prompt || undefined,
	custom: true
});

export async function getProblems(supabase: Client): Promise<Problem[]> {
	const rows = must(await supabase.from('custom_problems').select('id, title, track, level, url, prompt').order('created_at'));
	return [...catalog, ...rows.map(fromRow)];
}

export async function getProblem(supabase: Client, id: string): Promise<Problem> {
	const problem = (await getProblems(supabase)).find((p) => p.id === id);
	if (!problem) error(404, 'Soal ini tidak ada.');
	return problem;
}

export const getAttempts = async (supabase: Client) => must(await supabase.from('attempts').select('*').order('solved_on'));

// shortcut: Supabase membatasi 1.000 baris per permintaan, tambah halaman kalau riwayat melewati sekitar 3 tahun.
export const getActivities = async (supabase: Client) =>
	must(await supabase.from('activities').select('day, problem_id, minutes, study_minutes, outcome, created_at').order('day', { ascending: false }).order('created_at', { ascending: false }));

export function parseProblem(data: FormData) {
	const text = (name: string) => String(data.get(name) ?? '').trim();
	const values = { title: text('title'), track: text('track'), level: text('level'), url: text('url'), prompt: text('prompt') };
	const errors: { title?: string; url?: string; prompt?: string } = {};
	if (!values.title) errors.title = 'Isi judul soalnya.';
	else if (values.title.length > 200) errors.title = 'Judul maksimal 200 huruf.';
	if (values.url && !(URL.canParse(values.url) && /^https?:\/\//.test(values.url) && values.url.length <= 2000))
		errors.url = 'Tautan harus diawali http:// atau https://.';
	if (values.prompt.length > 20000) errors.prompt = 'Isi soal maksimal 20.000 huruf.';
	if (!Object.hasOwn(TRACKS, values.track) || !Object.hasOwn(LEVELS, values.level)) error(400, 'Jenis atau tingkat tidak dikenal.');
	return { values, errors, row: { ...values, url: values.url || null }, valid: Object.keys(errors).length === 0 };
}

type DocNode = { type?: string; text?: string; content?: DocNode[] };
const firstCode = (node: DocNode): string | undefined =>
	node.type === 'codeBlock'
		? node.content?.map((child) => child.text ?? '').join('')
		: node.content?.reduce<string | undefined>((found, child) => found ?? firstCode(child), undefined);

type Activity = Awaited<ReturnType<typeof getActivities>>[number];

/** Lengkapi aktivitas dengan soal dan cuplikan solusinya untuk kartu di feed. */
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

/** Isi satu lingkaran di kalender: soal yang selesai didahulukan. */
export function dayActivity(activities: Activity[], byId: Map<string, Problem>, day: string) {
	const list = activities.filter((a) => a.day === day);
	const main = list.find((a) => a.outcome) ?? list.at(0);
	return main && { track: byId.get(main.problem_id)?.track ?? ('algoritma' as Track), done: !!main.outcome };
}
