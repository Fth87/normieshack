import { must } from '#lib/server/data.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals: { supabase } }) => ({
	notes: must(await supabase.from('notes').select('id, problem_id, title, excerpt, updated_at').order('updated_at', { ascending: false }))
});
