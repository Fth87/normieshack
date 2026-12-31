import { algoritma } from './algoritma';
import { ml } from './ml';
import { rag } from './rag';
import { sql } from './sql';
import { teori } from './teori';

export const TRACKS = {
	algoritma: 'Algoritma',
	sql: 'SQL',
	ml: 'Coding ML',
	rag: 'RAG dan agent',
	teori: 'Teori interview'
} as const;
export type Track = keyof typeof TRACKS;

export const LEVELS = { E: 'Mudah', M: 'Sedang', H: 'Sulit' } as const;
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

export const catalog: Problem[] = Object.entries({ algoritma, sql, ml, rag, teori }).flatMap(
	([track, seeds]) => seeds.map((seed) => ({ ...seed, track: track as Track }))
);
