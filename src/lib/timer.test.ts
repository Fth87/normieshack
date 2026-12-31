import { expect, it } from 'vitest';
import { settle, spent, toMinutes, type Timer } from './timer';

it('memisahkan waktu coba sendiri dan pelajari solusi', () => {
	const idle: Timer = { phase: 'try', startedAt: null, elapsed: { try: 0, study: 0 } };
	const trying = settle(idle, 'try', true, 1000);
	const studying = settle(trying, 'study', true, 61000);
	const paused = settle(studying, 'study', false, 91000);
	expect(paused).toEqual({ phase: 'study', startedAt: null, elapsed: { try: 60000, study: 30000 } });
	expect(spent(paused, 'study', 999999)).toBe(30000);
	expect([toMinutes(60000), toMinutes(30000), toMinutes(0)]).toEqual([1, 1, 0]);
});
