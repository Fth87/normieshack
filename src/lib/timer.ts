// Timer disimpan di browser, jadi tetap berjalan saat halaman ditutup atau dimuat ulang.
export const PHASES = { try: 'Coba sendiri', study: 'Pelajari solusi' } as const;
export type Phase = keyof typeof PHASES;
export type Timer = { phase: Phase; startedAt: number | null; elapsed: Record<Phase, number> };
export type Targets = Record<Phase, number>;

export const spent = (timer: Timer, phase: Phase, now = Date.now()) =>
	timer.elapsed[phase] + (timer.phase === phase && timer.startedAt ? now - timer.startedAt : 0);

/** Pindahkan waktu berjalan ke `elapsed`, lalu lanjut atau berhenti di tahap yang diminta. */
export const settle = (timer: Timer, phase: Phase, running: boolean, now = Date.now()): Timer => ({
	phase,
	startedAt: running ? now : null,
	elapsed: { try: spent(timer, 'try', now), study: spent(timer, 'study', now) }
});

export const toMinutes = (ms: number) => Math.min(999, Math.ceil(ms / 60000));

function read(key: string) {
	try {
		return JSON.parse(localStorage.getItem(key) ?? 'null');
	} catch {
		// Penyimpanan diblokir: timer tetap jalan selama halaman terbuka.
		return null;
	}
}
function write(key: string, value: unknown) {
	try {
		if (value === null) localStorage.removeItem(key);
		else localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// Lihat read.
	}
}

export const readTimer = (id: string): Timer => read(`timer:${id}`) ?? { phase: 'try', startedAt: null, elapsed: { try: 0, study: 0 } };
export const writeTimer = (id: string, timer: Timer | null) => write(`timer:${id}`, timer);

// shortcut: durasi berlaku per browser, pindahkan ke Supabase kalau ingin sama di HP dan laptop.
export const readTargets = (fallback: Targets): Targets => ({ ...fallback, ...read('targets') });
export const writeTargets = (targets: Targets) => write('targets', targets);
