import { algorithms } from './algorithms';
import { ml } from './ml';
import { rag } from './rag';
import { sql } from './sql';
import { theory } from './theory';

export const TRACKS = {
	algorithms: 'Algorithms',
	sql: 'SQL',
	ml: 'ML coding',
	rag: 'RAG and agents',
	theory: 'Interview theory'
} as const;
export type Track = keyof typeof TRACKS;

export const LEVELS = { E: 'Easy', M: 'Medium', H: 'Hard' } as const;
export type Level = keyof typeof LEVELS;
export const TARGET_MINUTES: Record<Level, number> = { E: 25, M: 40, H: 60 };

export type Seed = {
	id: string;
	title: string;
	level: Level;
	topic: string;
	hint?: string;
	prompt?: string;
	url?: string;
	number?: number;
	video?: string;
};
export type Problem = Omit<Seed, 'topic'> & { track: Track; topic?: string; custom?: boolean };

// Easy first, so the daily pick stays Easy until a track runs out of them.
export const catalog: Problem[] = Object.entries({ algorithms, sql, ml, rag, theory })
	.flatMap(([track, seeds]) => seeds.map((seed) => ({ ...seed, track: track as Track })))
	.sort((a, b) => 'EMH'.indexOf(a.level) - 'EMH'.indexOf(b.level));

/** Topics of each track, largest first. */
export const TOPICS = Object.fromEntries(
	Object.keys(TRACKS).map((track) => {
		const counts = new Map<string, number>();
		for (const p of catalog) if (p.track === track) counts.set(p.topic!, (counts.get(p.topic!) ?? 0) + 1);
		return [track, [...counts].sort((a, b) => b[1] - a[1]).map(([topic]) => topic)];
	})
) as Record<Track, string[]>;
