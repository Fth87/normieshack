import { error as httpError, fail, redirect } from '@sveltejs/kit';
import { getProblem, must, parseProblem } from '#lib/server/data.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals: { supabase } }) => {
	const problem = await getProblem(supabase, params.id);
	if (!problem.custom) httpError(404, 'Hanya soal buatanmu yang bisa diubah.');
	return { problem };
};

export const actions: Actions = {
	simpan: async ({ request, params, locals: { supabase } }) => {
		const { values, errors, row, valid } = parseProblem(await request.formData());
		if (!valid) return fail(400, { values, errors, message: '' });
		const { error } = await supabase.from('custom_problems').update(row).eq('id', params.id);
		if (error) return fail(503, { values, errors, message: 'Perubahan belum tersimpan. Coba simpan lagi.' });
		redirect(303, `/soal/${params.id}`);
	},
	hapus: async ({ params, locals: { supabase } }) => {
		// Solusi yang sudah ditulis tidak ikut hilang, tetapi menjadi catatan biasa.
		must(await supabase.from('notes').update({ problem_id: null }).eq('problem_id', params.id).select('id'));
		must(await supabase.from('attempts').delete().eq('problem_id', params.id).select('problem_id'));
		must(await supabase.from('custom_problems').delete().eq('id', params.id).select('id'));
		redirect(303, '/soal?jenis=sendiri');
	}
};
