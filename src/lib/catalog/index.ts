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
	topic?: string;
	hint?: string;
	prompt?: string;
	url?: string;
	number?: number;
	video?: string;
};
export type Problem = Seed & { track: Track; custom?: boolean };

// Easy first, so the daily pick stays Easy until a track runs out of them.
export const catalog: Problem[] = Object.entries({ algorithms, sql, ml, rag, theory })
	.flatMap(([track, seeds]) => seeds.map((seed) => ({ ...seed, track: track as Track })))
	.sort((a, b) => 'EMH'.indexOf(a.level) - 'EMH'.indexOf(b.level));
