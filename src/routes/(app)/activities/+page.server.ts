import { today } from '#lib/plan.js';
import { buildFeed, getActivities, getProblems } from '#lib/server/data.js';
import type { PageServerLoad } from './$types';

const SIZE = 20;

export const load: PageServerLoad = async ({ url, locals: { supabase } }) => {
	const page = Math.max(1, Math.floor(Number(url.searchParams.get('page'))) || 1);
	const [problems, activities] = await Promise.all([getProblems(supabase), getActivities(supabase)]);
	return {
		now: today(),
		page,
		more: activities.length > page * SIZE,
		feed: await buildFeed(supabase, problems, activities.slice((page - 1) * SIZE, page * SIZE))
	};
};
