import { McpServer } from '@modelcontextprotocol/server';
import { isHttpError } from '@sveltejs/kit';
import * as z from 'zod/v4';
import { LEVELS, TRACKS, type Problem, type Track } from '#lib/catalog/index.js';
import { docToText, textToBlocks, toContent } from '#lib/note-text.js';
import { isDay, OUTCOMES, today, topicStats, type Outcome } from '#lib/plan.js';
import { getActivities, getAttempts, getHome, getProblem, getProblems, must, saveActivity } from './data';

type Client = App.Locals['supabase'];
type Doc = Parameters<typeof docToText>[0];

const keys = <T extends string>(labels: Record<T, string>) => Object.keys(labels) as [T, ...T[]];
const short = (p: Problem) => ({ id: p.id, title: p.title, track: TRACKS[p.track], level: LEVELS[p.level], topic: p.topic, url: p.url });
const minutes = z.number().int().min(1).max(999).optional();

/** Tools for AI apps. `supabase` carries the app's token, so row level security limits it to one account. */
export function createMcpServer(supabase: Client, origin: string) {
	const server = new McpServer(
		{ name: 'normieshack', version: '1.0.0' },
		{
			instructions:
				'normieshack tracks one coding practice problem a day. Find problem ids with get_today or find_problems. Only log practice the user says they did. Topics and hints can spoil an unsolved problem, so share them only when asked.'
		}
	);
	// Problems are linked, so people can open the page with the timer and the editor.
	const page = (id: string) => `${origin}/problems/${id}`;

	function tool<T extends z.ZodRawShape>(name: string, title: string, description: string, shape: T, readOnly: boolean, run: (args: z.infer<z.ZodObject<T>>) => Promise<unknown>) {
		server.registerTool(
			name,
			{ title, description, inputSchema: z.object(shape) as z.ZodType, annotations: { readOnlyHint: readOnly, destructiveHint: false, openWorldHint: false } },
			async (args) => {
				try {
					return { content: [{ type: 'text', text: JSON.stringify(await run(args as z.infer<z.ZodObject<T>>)) }] };
				} catch (e) {
					const message = isHttpError(e) ? e.body.message : e instanceof Refused ? e.message : 'Something went wrong in normieshack.';
					if (!isHttpError(e) && !(e instanceof Refused)) console.error(e);
					return { content: [{ type: 'text', text: message }], isError: true };
				}
			}
		);
	}

	tool('get_today', 'Today', "Today's recommended problem, unfinished problems, reviews that are due, what was practiced today, and streaks.", {}, true, async () => {
		const home = await getHome(supabase);
		return {
			today: home.now,
			practiced_today: home.active,
			solved_today: home.solvedToday.map(short),
			recommended: home.active ? undefined : home.plan[0] && { ...short(home.plan[0].problem), page: page(home.plan[0].problem.id) },
			next_days: home.plan.slice(home.active ? 0 : 1).map(({ day, problem }) => ({ day, ...short(problem) })),
			unfinished: home.unfinished.map(short),
			reviews_due: home.reviews.map(({ problem, keyIdea }) => ({ ...short(problem), key_idea: keyIdea })),
			streak: home.streak
		};
	});

	tool('get_progress', 'Progress', 'Totals, streaks, how each topic is going (weakest first), and the latest 30 activities.', {}, true, async () => {
		const [problems, attempts, activities, home] = await Promise.all([getProblems(supabase), getAttempts(supabase), getActivities(supabase), getHome(supabase)]);
		const byId = new Map(problems.map((p) => [p.id, p]));
		return {
			...home.counts,
			streak: home.streak,
			topics: topicStats(problems, attempts, activities, today()),
			latest: activities.slice(0, 30).map(({ problem_id, day, minutes, study_minutes, outcome }) => ({
				day,
				problem_id,
				title: byId.get(problem_id)?.title,
				result: outcome ? OUTCOMES[outcome as Outcome] : 'In progress',
				minutes,
				study_minutes
			}))
		};
	});

	tool(
		'find_problems',
		'Find problems',
		'Search the problem list by title, track, topic, level, or solved state. Returns up to 20 matches.',
		{
			query: z.string().max(200).optional().describe('Part of the title'),
			track: z.enum(keys(TRACKS)).optional(),
			topic: z.string().max(60).optional().describe('For example "Dynamic programming"'),
			level: z.enum(keys(LEVELS)).optional().describe('E is Easy, M is Medium, H is Hard'),
			solved: z.boolean().optional()
		},
		true,
		async ({ query, track, topic, level, solved }) => {
			const [problems, attempts] = await Promise.all([getProblems(supabase), getAttempts(supabase)]);
			const done = new Set(attempts.map((a) => a.problem_id));
			const has = (text: string | undefined, part: string) => !!text?.toLowerCase().includes(part.toLowerCase().trim());
			const found = problems.filter(
				(p) =>
					(!query || has(p.title, query)) &&
					(!track || p.track === (track as Track)) &&
					(!topic || has(p.topic, topic)) &&
					(!level || p.level === level) &&
					(solved === undefined || done.has(p.id) === solved)
			);
			return { total: found.length, problems: found.slice(0, 20).map((p) => ({ ...short(p), solved: done.has(p.id) })) };
		}
	);

	tool('get_problem', 'Open a problem', 'One problem with its description, hint, practice history, and the saved solution.', { problem_id: z.string().max(200) }, true, async ({ problem_id }) => {
		const [problem, activities, attempts, notes] = await Promise.all([
			getProblem(supabase, problem_id),
			supabase.from('activities').select('day, minutes, study_minutes, outcome').eq('problem_id', problem_id).order('day'),
			supabase.from('attempts').select('outcome, key_idea, solved_on, next_review').eq('problem_id', problem_id),
			supabase.from('notes').select('content').eq('problem_id', problem_id)
		]);
		const note = must(notes).at(0);
		return {
			...short(problem),
			page: page(problem.id),
			description: problem.prompt,
			hint: problem.hint,
			result: must(attempts).at(0),
			history: must(activities),
			solution: note && docToText(note.content as Doc)
		};
	});

	tool(
		'log_practice',
		'Log practice',
		'Record practice on a problem. One entry per problem per day: logging the same day again updates it, and fields you leave out keep their value. The day counts for the streak even when the problem is not finished.',
		{
			problem_id: z.string().max(200),
			result: z.enum([...keys(OUTCOMES), 'in_progress']).describe('self: solved without help. hint: needed a hint. solution: read the solution. in_progress: not finished'),
			minutes: minutes.describe('Minutes spent trying'),
			study_minutes: minutes.describe('Minutes spent studying the solution'),
			key_idea: z.string().trim().max(1000).optional().describe('The one idea to remember, shown at the next review. Only for finished problems'),
			day: z.string().optional().describe('YYYY-MM-DD, today when left out')
		},
		false,
		async ({ problem_id, result, day = today(), ...rest }) => {
			if (!isDay(day)) throw new Refused('The day must be today or earlier, written as YYYY-MM-DD.');
			const problem = await getProblem(supabase, problem_id);
			const [entries, attempts] = await Promise.all([
				supabase.from('activities').select('minutes, study_minutes, outcome').eq('problem_id', problem_id).eq('day', day),
				supabase.from('attempts').select('key_idea').eq('problem_id', problem_id)
			]);
			const entry = must(entries).at(0);
			const outcome = result === 'in_progress' ? null : (result as Outcome);
			// Undoing a result deletes it, and connected apps cannot delete.
			if (!outcome && entry?.outcome) throw new Refused(`This problem is already finished on ${day}. Change it in normieshack.`);
			const saved = await saveActivity(supabase, {
				problem_id,
				day,
				outcome,
				minutes: rest.minutes ?? entry?.minutes ?? null,
				study_minutes: rest.study_minutes ?? entry?.study_minutes ?? null,
				key_idea: rest.key_idea ?? must(attempts).at(0)?.key_idea ?? ''
			});
			if (!saved) throw new Refused("The practice wasn't saved. Try again.");
			return { saved: short(problem), day, result, streak: (await getHome(supabase)).streak };
		}
	);

	tool(
		'read_notes',
		'Read notes',
		'The latest notes and solutions, newest first. Returns up to 10 with their full text.',
		{ query: z.string().max(200).optional().describe('Words in the title or text') },
		true,
		async ({ query = '' }) => {
			const notes = must(await supabase.from('notes').select('id, title, problem_id, content, updated_at').order('updated_at', { ascending: false }))
				.map(({ content, ...note }) => ({ ...note, text: docToText(content as Doc) }))
				.filter((n) => `${n.title}\n${n.text}`.toLowerCase().includes(query.toLowerCase().trim()));
			return { total: notes.length, notes: notes.slice(0, 10) };
		}
	);

	tool(
		'add_note',
		'Add a note',
		'Write a new note, or the solution of a problem when problem_id is set. An existing solution is kept and the text is added below it. Write plain text, with ``` fences around code.',
		{
			text: z.string().trim().min(1).max(20000),
			title: z.string().trim().max(300).optional().describe('Not used for solutions'),
			problem_id: z.string().max(200).optional()
		},
		false,
		async ({ text, title = '', problem_id }) => {
			const problem = problem_id ? await getProblem(supabase, problem_id) : undefined;
			const old = problem && must(await supabase.from('notes').select('id, content, updated_at').eq('problem_id', problem.id)).at(0);
			const content = { type: 'doc', content: [...((old?.content as Doc | undefined)?.content ?? []), ...textToBlocks(text)] };
			const note = {
				title: problem?.title ?? title,
				content: toContent(content.content),
				excerpt: [...docToText(content).replace(/\s+/g, ' ')].slice(0, 200).join(''),
				updated_at: new Date().toISOString()
			};
			// Matching updated_at protects text typed in the app at the same moment.
			const query = old
				? supabase.from('notes').update(note).eq('id', old.id).eq('updated_at', old.updated_at)
				: supabase.from('notes').insert({ ...note, problem_id: problem?.id ?? null });
			const { data, error } = await query.select('id').maybeSingle();
			if (error || !data) throw new Refused("The note wasn't saved because it changed at the same time. Try again.");
			return { saved: note.title || 'Untitled', page: problem ? page(problem.id) : `${origin}/notes/${data.id}` };
		}
	);

	return server;
}

/** An error whose message is meant for the person using the tool. */
class Refused extends Error {}
