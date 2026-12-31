import type { Json } from '#lib/database.types.js';
import type { RequestHandler } from './$types';

const text = (value: unknown, max: number) => (typeof value === 'string' ? [...value].slice(0, max).join('') : '');

/** Simpan otomatis dari editor. Tanpa id berarti catatan baru. */
export const PUT: RequestHandler = async ({ request, locals: { supabase } }) => {
	const body = await request.json().catch(() => null);
	if (body?.content?.type !== 'doc') return new Response('Isi catatan tidak valid', { status: 400 });

	const note = {
		title: text(body.title, 300),
		excerpt: text(body.excerpt, 200),
		content: body.content as NonNullable<Json>,
		updated_at: new Date().toISOString()
	};
	// Syarat updated_at mencegah tab lama menimpa tulisan yang lebih baru.
	const query = body.id
		? supabase.from('notes').update(note).eq('id', String(body.id)).eq('updated_at', String(body.updated_at))
		: supabase.from('notes').insert({ ...note, problem_id: body.problem_id ? text(body.problem_id, 200) : null });
	const { data, error } = await query.select('id, updated_at').maybeSingle();

	if (error?.code === '23505' || (!error && !data)) return new Response('Catatan berubah di tempat lain', { status: 409 });
	if (error) {
		console.error(error);
		return new Response('Gagal menyimpan', { status: 503 });
	}
	return Response.json(data);
};
