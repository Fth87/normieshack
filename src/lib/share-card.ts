import { LEVELS, TRACKS, type Level, type Track } from './catalog';
import { addDays, formatDay, formatMinutes, plural } from './plan';

export type ShareCard = {
	day: string;
	title: string;
	track: Track;
	level: Level;
	outcome: string | null;
	minutes: number;
	streak: { daily: { current: number }; weekly: { current: number } };
	/** Practiced days of that year. */
	days: string[];
};

const W = 1080;
const H = 1920;
const LEFT = 90;
const WIDE = W - LEFT * 2;
const FAMILY = "'Schibsted Grotesk Variable', system-ui, sans-serif";

/** Split into lines that fit, cutting words that are wider than a line. */
function wrap(ctx: CanvasRenderingContext2D, text: string) {
	const lines: string[] = [];
	let line = '';
	for (let word of text.split(/\s+/)) {
		if (line && ctx.measureText(`${line} ${word}`).width > WIDE) {
			lines.push(line);
			line = '';
		}
		while (ctx.measureText(word).width > WIDE) {
			let end = word.length - 1;
			while (ctx.measureText(word.slice(0, end)).width > WIDE) end--;
			lines.push(word.slice(0, end));
			word = word.slice(end);
		}
		line = line ? `${line} ${word}` : word;
	}
	return [...lines, line];
}

/** Draw a 9:16 card. Instagram covers about 250px at the top and bottom of a Story, so those stay empty. */
export async function drawShareCard(canvas: HTMLCanvasElement, card: ShareCard, logoUrl: string) {
	const logo = new Image();
	logo.src = logoUrl;
	await Promise.all([logo.decode(), ...[500, 700, 800].map((weight) => document.fonts.load(`${weight} 40px ${FAMILY}`))]);

	canvas.width = W;
	canvas.height = H;
	const ctx = canvas.getContext('2d')!;
	const text = (value: string, x: number, y: number, size: number, weight: number, color: string) => {
		ctx.font = `${weight} ${size}px ${FAMILY}`;
		ctx.fillStyle = color;
		ctx.fillText(value, x, y);
	};
	const stats = (items: [string, string][], y: number, gap: number) => {
		const width = (value: string, size: number, weight: number) => {
			ctx.font = `${weight} ${size}px ${FAMILY}`;
			return ctx.measureText(value).width;
		};
		let size = 68;
		let widths: number[];
		do {
			size -= 4;
			widths = items.map(([label, value]) => Math.max(width(label, 34, 500), width(value, size, 700)));
		} while (widths.reduce((sum, w) => sum + w, gap * (items.length - 1)) > WIDE && size > 32);
		let x = LEFT;
		items.forEach(([label, value], i) => {
			text(label, x, y, 34, 500, '#b4b4ae');
			text(value, x, y + 78, size, 700, '#ffffff');
			x += widths[i] + gap;
		});
	};

	ctx.fillStyle = '#1d1d1b';
	ctx.fillRect(0, 0, W, H);
	ctx.drawImage(logo, LEFT, 270, 72, 72);
	text('normieshack', LEFT + 92, 323, 48, 800, '#ffffff');

	let size = 104;
	let lines: string[];
	do {
		size -= 8;
		ctx.font = `800 ${size}px ${FAMILY}`;
		lines = wrap(ctx, card.title);
	} while (lines.length * size > 320 && size > 48);
	if (lines.length > 6) lines = [...lines.slice(0, 5), `${lines[5].slice(0, -1)}…`];
	// The title grows upward from the numbers.
	const titleTop = 900 - lines.length * size * 1.06;
	lines.forEach((line, i) => text(line, LEFT, titleTop + size * (i * 1.06 + 0.85), size, 800, '#ffffff'));
	text(`${TRACKS[card.track]}, ${formatDay(card.day)}`, LEFT, titleTop - 30, 38, 500, '#b4b4ae');

	const result = { self: 'On my own', hint: 'With a hint', solution: 'Studied it' }[card.outcome ?? ''] ?? 'In progress';
	const facts: [string, string][] = [['Level', LEVELS[card.level]], ['Result', result]];
	if (card.minutes) facts.unshift(['Time', formatMinutes(card.minutes)]);
	stats(facts, 970, 64);

	// One dot per day of the year, the same motif as the banner.
	const first = `${card.day.slice(0, 4)}-01-01`;
	const active = new Set(card.days);
	const columns = 30;
	const radius = 11;
	const step = (WIDE - radius * 2) / (columns - 1);
	for (let i = 0, day = first; day.startsWith(first.slice(0, 4)); i++, day = addDays(day, 1)) {
		ctx.beginPath();
		ctx.arc(LEFT + (i % columns) * step + radius, 1130 + Math.floor(i / columns) * step, radius, 0, Math.PI * 2);
		ctx.fillStyle = active.has(day) ? '#fc5200' : '#3b3b37';
		ctx.fill();
	}

	stats([['Daily streak', plural(card.streak.daily.current, 'day')], ['Weekly streak', plural(card.streak.weekly.current, 'week')]], 1585, 90);
}
