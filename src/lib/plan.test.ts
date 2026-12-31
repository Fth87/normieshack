import { describe, expect, it } from 'vitest';
import { catalog, type Problem } from './catalog';
import { addDays, firstReview, nextReview, planDays, ROTATION, streaks, today, weekday } from './plan';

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
