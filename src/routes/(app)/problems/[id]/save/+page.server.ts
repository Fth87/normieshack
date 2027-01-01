import { fail, redirect } from '@sveltejs/kit';
import { firstReview, OUTCOMES, today, type Outcome } from '#lib/plan.js';
import { getProblem, must } from '#lib/server/data.js';
import type { Actions, PageServerLoad } from './$types';

const isDay = (value: string) => /^20\d\d-(0[1-9]|1[0-2])-\d\d$/.test(value) && !Number.isNaN(Date.parse(value)) && value <= today();

export const load: PageServerLoad = async ({ params, url, locals: { supabase } }) => {
	const asked = url.searchParams.get('date') ?? '';
	const day = isDay(asked) ? asked : today();
	const [problem, activities, attempts] = await Promise.all([
		getProblem(supabase, params.id),
		supabase.from('activities').select('minutes, study_minutes, outcome').eq('problem_id', params.id).eq('day', day),
		supabase.from('attempts').select('key_idea').eq('problem_id', params.id)
	]);
	return { problem, day, now: today(), activity: must(activities).at(0), keyIdea: must(attempts).at(0)?.key_idea ?? '' };
};

export const actions: Actions = {
	save: async ({ request, params, locals: { supabase } }) => {
		const data = await request.formData();
		const text = (name: string) => String(data.get(name) ?? '').trim();
		const values = { outcome: text('outcome'), minutes: text('minutes'), study_minutes: text('study_minutes'), key_idea: text('key_idea'), day: text('day') };
		const { outcome, minutes, study_minutes, key_idea, day } = values;
		const done = Object.hasOwn(OUTCOMES, outcome);

		const errors: { outcome?: string; minutes?: string; study_minutes?: string; key_idea?: string; day?: string } = {};
		if (!done && outcome !== 'progress') errors.outcome = 'Choose a result.';
		for (const name of ['minutes', 'study_minutes'] as const)
			if (values[name] && !/^0*[1-9]\d{0,2}$/.test(values[name])) errors[name] = 'Enter 1 to 999 minutes.';
		if (key_idea.length > 1000) errors.key_idea = 'Use at most 1,000 characters.';
		if (!isDay(day)) errors.day = 'Choose today or an earlier day.';
		if (Object.keys(errors).length) return fail(400, { values, errors, message: '' });

		await getProblem(supabase, params.id);
		const failed = () => fail(503, { values, errors, message: "The activity wasn't saved. Your text is still here, so try saving again." });

		const activity = await supabase
			.from('activities')
			.upsert({ problem_id: params.id, day, minutes: Number(minutes) || null, study_minutes: Number(study_minutes) || null, outcome: done ? outcome : null });
		if (activity.error) return failed();

		const from = text('from');
		const old = must(await supabase.from('attempts').select('outcome, solved_on, step, next_review').eq('problem_id', params.id)).at(0);
		if (done && (!old || old.solved_on <= day || old.solved_on === from)) {
			// Editing only the text does not restart the review schedule.
			const schedule =
				old?.outcome === outcome && old.solved_on === day
					? { step: old.step, next_review: old.next_review }
					: firstReview(outcome as Outcome, day);
			const attempt = await supabase.from('attempts').upsert({ problem_id: params.id, outcome, key_idea, solved_on: day, ...schedule });
			if (attempt.error) return failed();
		} else if (!done && old && (old.solved_on === day || old.solved_on === from)) {
			if ((await supabase.from('attempts').delete().eq('problem_id', params.id)).error) return failed();
		}

		// The date changed, so move the activity away from the old date.
		if (isDay(from) && from !== day) {
			if ((await supabase.from('activities').delete().eq('problem_id', params.id).eq('day', from)).error) return failed();
		}
		// Just finished, not an edit of an earlier result.
		const finished = done && old?.solved_on !== day && old?.solved_on !== from;
		redirect(303, finished ? `/problems/${params.id}/share?date=${day}&saved` : '/');
	},
	delete: async ({ request, params, locals: { supabase } }) => {
		const day = String((await request.formData()).get('from'));
		must(await supabase.from('attempts').delete().eq('problem_id', params.id).eq('solved_on', day).select('problem_id'));
		must(await supabase.from('activities').delete().eq('problem_id', params.id).eq('day', day).select('day'));
		redirect(303, '/');
	}
};
