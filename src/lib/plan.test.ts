import { describe, expect, it } from 'vitest';
import { catalog, type Problem } from './catalog';
import { addDays, firstReview, nextReview, planDays, streaks, today } from './plan';

describe('tanggal', () => {
	it('memakai WIB, bukan UTC', () => {
		expect(today(new Date('2026-12-31T16:59:00Z'))).toBe('2026-12-31');
		expect(today(new Date('2026-12-31T17:00:00Z'))).toBe('2027-01-01');
	});
	it('melewati batas bulan dan tahun', () => {
		expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
		expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
	});
});

describe('pengulangan', () => {
	it('memberi jarak menurut hasil', () => {
		expect(firstReview('self', '2027-01-01')).toEqual({ step: 1, next_review: '2027-01-15' });
		expect(firstReview('hint', '2027-01-01')).toEqual({ step: 0, next_review: '2027-01-04' });
	});
	it('kembali ke awal saat lupa dan selesai setelah jarak terakhir', () => {
		expect(nextReview(2, false, '2027-01-01')).toEqual({ step: 0, next_review: '2027-01-04' });
		expect(nextReview(2, true, '2027-01-01')).toEqual({ step: 3, next_review: null });
	});
});

describe('streak', () => {
	it('belum putus sebelum hari ini lewat', () => {
		expect(streaks(['2027-01-01', '2027-01-02'], '2027-01-03')).toEqual({ current: 2, longest: 2 });
		expect(streaks(['2027-01-01', '2027-01-02'], '2027-01-04')).toEqual({ current: 0, longest: 2 });
	});
	it('menghitung satu hari sekali dan melewati pergantian tahun', () => {
		expect(streaks(['2027-01-01', '2026-12-31', '2027-01-01'], '2027-01-01')).toEqual({ current: 2, longest: 2 });
		expect(streaks([], '2027-01-01')).toEqual({ current: 0, longest: 0 });
	});
});

describe('rencana harian', () => {
	it('mengikuti jenis per hari tanpa soal berulang', () => {
		const plan = planDays(catalog, new Set(), '2027-01-01', 7);
		expect(plan.map((p) => p.problem.track)).toEqual(['algoritma', 'rag', 'teori', 'algoritma', 'sql', 'algoritma', 'ml']);
		expect(new Set(plan.map((p) => p.problem.id)).size).toBe(7);
	});
	it('melewati yang sudah selesai dan mendahulukan soal sendiri', () => {
		const mine: Problem = { id: 'x', title: 'Soalku', level: 'E', track: 'algoritma', custom: true };
		expect(planDays([...catalog, mine], new Set(), '2027-01-01', 1)[0].problem.id).toBe('x');
		expect(planDays(catalog, new Set(['contains-duplicate']), '2027-01-01', 1)[0].problem.id).toBe('valid-palindrome');
	});
	it('memakai jenis lain saat satu jenis habis, dan kosong saat semua habis', () => {
		const sql = catalog.filter((p) => p.track === 'sql');
		expect(planDays(sql, new Set(), '2027-01-01', 1)[0].problem.track).toBe('sql');
		expect(planDays(catalog, new Set(catalog.map((p) => p.id)), '2027-01-01', 7)).toEqual([]);
	});
	it('punya id unik di seluruh daftar', () => {
		expect(new Set(catalog.map((p) => p.id)).size).toBe(catalog.length);
	});
});
