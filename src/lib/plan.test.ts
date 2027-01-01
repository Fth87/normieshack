import { describe, expect, it } from 'vitest';
import { catalog, TOPICS, type Problem } from './catalog';
import { addDays, firstReview, getFocus, nextReview, planDays, ROTATION, streaks, today, topicStats, weekday } from './plan';

describe('dates', () => {
	it('uses Jakarta time, not UTC', () => {
		expect(today(new Date('2026-12-31T16:59:00Z'))).toBe('2026-12-31');
		expect(today(new Date('2026-12-31T17:00:00Z'))).toBe('2027-01-01');
	});
	it('crosses month and year boundaries', () => {
		expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
		expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
	});
});

describe('reviews', () => {
	it('spaces reviews by outcome', () => {
		expect(firstReview('self', '2027-01-01')).toEqual({ step: 1, next_review: '2027-01-15' });
		expect(firstReview('hint', '2027-01-01')).toEqual({ step: 0, next_review: '2027-01-04' });
	});
	it('restarts when forgotten and ends after the last interval', () => {
		expect(nextReview(2, false, '2027-01-01')).toEqual({ step: 0, next_review: '2027-01-04' });
		expect(nextReview(2, true, '2027-01-01')).toEqual({ step: 3, next_review: null });
	});
});

describe('streak', () => {
	it('is not broken until today is over', () => {
		expect(streaks(['2027-01-01', '2027-01-02'], '2027-01-03').daily).toEqual({ current: 2, longest: 2 });
		expect(streaks(['2027-01-01', '2027-01-02'], '2027-01-04').daily).toEqual({ current: 0, longest: 2 });
	});
	it('counts each day once and crosses the new year', () => {
		expect(streaks(['2027-01-01', '2026-12-31', '2027-01-01'], '2027-01-01').daily).toEqual({ current: 2, longest: 2 });
		expect(streaks([], '2027-01-01').daily).toEqual({ current: 0, longest: 0 });
	});
	it('counts weeks from Monday to Sunday, and the current week is not a miss yet', () => {
		// Friday, then the Sunday of the next week. Monday Jan 11 starts a new week.
		const days = ['2027-01-01', '2027-01-10'];
		expect(streaks(days, '2027-01-10').weekly).toEqual({ current: 2, longest: 2 });
		expect(streaks(days, '2027-01-17').weekly).toEqual({ current: 2, longest: 2 });
		expect(streaks(days, '2027-01-18').weekly).toEqual({ current: 0, longest: 2 });
		expect(streaks(['2027-01-04', '2027-01-05'], '2027-01-05').weekly).toEqual({ current: 1, longest: 1 });
	});
});

describe('daily plan', () => {
	it('follows the track of each day without repeating a problem', () => {
		const plan = planDays(catalog, new Set(), '2027-01-01', 7);
		expect(plan.map((p) => p.problem.track)).toEqual(['algorithms', 'rag', 'theory', 'algorithms', 'sql', 'algorithms', 'ml']);
		expect(new Set(plan.map((p) => p.problem.id)).size).toBe(7);
	});
	it('skips solved problems and puts custom problems first', () => {
		const mine: Problem = { id: 'x', title: 'My problem', level: 'E', track: 'algorithms', custom: true };
		expect(planDays([...catalog, mine], new Set(), '2027-01-01', 1)[0].problem.id).toBe('x');
		expect(planDays(catalog, new Set(['contains-duplicate']), '2027-01-01', 1)[0].problem.id).toBe('valid-palindrome');
	});
	it('falls back to another track when one runs out, and is empty when all are done', () => {
		const sql = catalog.filter((p) => p.track === 'sql');
		expect(planDays(sql, new Set(), '2027-01-01', 1)[0].problem.track).toBe('sql');
		expect(planDays(catalog, new Set(catalog.map((p) => p.id)), '2027-01-01', 7)).toEqual([]);
	});
	it('has a new Easy problem in the right track for all 365 days of 2027', () => {
		const plan = planDays(catalog, new Set(), '2027-01-01', 365);
		expect(new Set(plan.map((p) => p.problem.id)).size).toBe(365);
		expect(plan.filter((p) => p.problem.level !== 'E' || p.problem.track !== ROTATION[weekday(p.day)])).toEqual([]);
	});
	it('has unique ids across the catalog', () => {
		expect(new Set(catalog.map((p) => p.id)).size).toBe(catalog.length);
	});
});

describe('topics', () => {
	const solved = (problem_id: string, outcome: string, minutes: number, solved_on = '2027-01-01') => ({ problem_id, outcome, minutes, solved_on, day: solved_on });
	it('covers every problem, and each topic has more than one', () => {
		expect(catalog.filter((p) => !p.topic)).toEqual([]);
		for (const [track, topics] of Object.entries(TOPICS))
			for (const topic of topics) expect(catalog.filter((p) => p.track === track && p.topic === topic).length, `${track} ${topic}`).toBeGreaterThan(1);
	});
	it('calls a topic weak when half of it needed help, ran long, or was left unfinished', () => {
		const list = [solved('min-stack', 'hint', 10), solved('valid-parentheses', 'self', 20), solved('two-sum', 'self', 26), solved('valid-anagram', 'self', 20), solved('group-anagrams', 'self', 40), solved('climbing-stairs', 'hint', 5)];
		const stats = topicStats(catalog, list, [...list, { problem_id: 'daily-temperatures', day: '2027-01-02', minutes: 5 }], '2027-01-02');
		expect(stats).toEqual([
			{ track: 'algorithms', topic: 'Stack', good: 1, total: 2, status: 'weak' },
			{ track: 'algorithms', topic: 'Dynamic programming', good: 0, total: 1, status: 'unsure' },
			{ track: 'algorithms', topic: 'Arrays and hashing', good: 2, total: 3, status: 'good' }
		]);
		expect(topicStats(catalog, [], [{ problem_id: 'min-stack', day: '2027-01-01', minutes: 5 }], '2027-01-02')[0]).toMatchObject({ good: 0, total: 1 });
	});
	it('favors a weak topic without repeating it back to back, and stays Easy', () => {
		const list = [solved('climbing-stairs', 'hint', 5), solved('house-robber', 'solution', 50)];
		const focus = getFocus(catalog, list, list, '2027-01-02');
		// Mondays, Wednesdays, and Fridays are algorithm days.
		const plan = planDays(catalog, new Set(list.map((a) => a.problem_id)), '2027-01-04', 14, focus).filter((p) => p.problem.track === 'algorithms');
		expect(plan.map((p) => p.problem.topic === 'Dynamic programming')).toEqual([false, true, false, true, false, true]);
		expect(plan.every((p) => p.problem.level === 'E' && p.weak === (p.problem.topic === 'Dynamic programming'))).toBe(true);
	});
});
