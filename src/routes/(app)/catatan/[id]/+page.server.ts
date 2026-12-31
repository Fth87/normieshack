import { error, redirect } from '@sveltejs/kit';
import { must } from '#lib/server/data.js';
import type { Actions, PageServerLoad } from './$types';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export const load: PageServerLoad = async ({ params, locals: { supabase } }) => {
	if (params.id === 'baru') return { note: undefined };
	if (!UUID.test(params.id)) error(404, 'Catatan ini tidak ada.');
	const note = must(await supabase.from('notes').select('id, problem_id, title, content, updated_at').eq('id', params.id)).at(0);
	if (!note) error(404, 'Catatan ini tidak ada.');
	if (note.problem_id) redirect(303, `/soal/${note.problem_id}`);
	return { note };
};

export const actions: Actions = {
	hapus: async ({ request, locals: { supabase } }) => {
		const id = String((await request.formData()).get('id'));
		must(await supabase.from('notes').delete().eq('id', id).select('id'));
		redirect(303, '/catatan');
	}
};
