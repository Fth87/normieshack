<script lang="ts">
	import { addDays, formatDay, formatMinutes } from '#lib/plan.js';

	/** Grafik area 12 minggu. Sentuh, arahkan, atau pindah fokus untuk melihat satu minggu. */
	type Week = { start: string; minutes: number; count: number };
	let { weeks }: { weeks: Week[] } = $props();
	let picked = $state<number>();
	const index = $derived(picked ?? weeks.length - 1);
	const week = $derived(weeks[index]);

	const H = 160;
	const top = $derived(Math.max(60, Math.ceil(Math.max(...weeks.map((w) => w.minutes)) / 60) * 60));
	const x = (i: number) => ((i + 0.5) / weeks.length) * 100;
	const y = (minutes: number) => 8 + (1 - minutes / top) * (H - 8);
	const line = $derived(weeks.map((w, i) => `${x(i)},${y(w.minutes)}`).join(' '));
	const range = (start: string) => {
		const short: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
		return `${formatDay(start, short)} sampai ${formatDay(addDays(start, 6), short)}`;
	};
	const month = (i: number) => {
		const name = formatDay(weeks[i].start, { month: 'short' });
		return i === 0 || name !== formatDay(weeks[i - 1].start, { month: 'short' }) ? name : '';
	};
</script>

<div aria-live="polite">
	<p class="font-semibold">{index === weeks.length - 1 ? 'Minggu ini' : range(week.start)}</p>
	<dl class="mt-2 flex gap-10">
		<div><dt class="text-xs text-muted-foreground">Waktu</dt><dd class="text-2xl font-semibold">{formatMinutes(week.minutes)}</dd></div>
		<div><dt class="text-xs text-muted-foreground">Aktivitas</dt><dd class="text-2xl font-semibold">{week.count}</dd></div>
	</dl>
</div>

<p class="mt-6 text-sm text-muted-foreground">12 minggu terakhir</p>
<div class="mt-2 grid grid-cols-[1fr_3rem]">
	<div class="relative" style:height="{H}px">
		<svg class="absolute inset-0 size-full" viewBox="0 0 100 {H}" preserveAspectRatio="none" aria-hidden="true">
			{#each [0, 0.5, 1] as part (part)}
				<line x1="0" x2="100" y1={y(top * part)} y2={y(top * part)} stroke="var(--border)" vector-effect="non-scaling-stroke" />
			{/each}
			<polygon points="{x(0)},{H} {line} {x(weeks.length - 1)},{H}" fill="var(--primary)" fill-opacity="0.16" />
			<line x1={x(index)} x2={x(index)} y1="8" y2={H} stroke="var(--foreground)" vector-effect="non-scaling-stroke" />
			<polyline points={line} fill="none" stroke="var(--primary)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
		</svg>
		{#each weeks as w, i (w.start)}
			<span
				class={['absolute size-2.5 -translate-1/2 rounded-full border-2 border-primary', i === index ? 'size-3.5 bg-primary' : 'bg-background']}
				style:left="{x(i)}%"
				style:top="{y(w.minutes)}px"
			></span>
			<button
				type="button"
				class="absolute inset-y-0"
				style:left="{(i / weeks.length) * 100}%"
				style:width="{100 / weeks.length}%"
				aria-label="{range(w.start)}: {formatMinutes(w.minutes)}, {w.count} aktivitas"
				aria-pressed={i === index}
				onpointerenter={() => (picked = i)}
				onfocus={() => (picked = i)}
				onclick={() => (picked = i)}
			></button>
		{/each}
	</div>
	<div class="relative text-right text-xs text-muted-foreground" aria-hidden="true">
		{#each [0, 0.5, 1] as part (part)}
			<span class="absolute right-0 -translate-y-1/2" style:top="{y(top * part)}px">{formatMinutes(top * part)}</span>
		{/each}
	</div>
	<div class="mt-2 grid text-center text-xs text-muted-foreground" style:grid-template-columns="repeat({weeks.length}, 1fr)" aria-hidden="true">
		{#each weeks as w, i (w.start)}<span class="whitespace-nowrap">{month(i)}</span>{/each}
	</div>
</div>
