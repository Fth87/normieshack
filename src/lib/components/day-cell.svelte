<script lang="ts">
	import type { Track } from '#lib/catalog/index.js';
	import TrackIcon from './track-icon.svelte';

	/** Satu hari di kalender streak: ikon jenis soal kalau ada aktivitas, tanggal kalau tidak. */
	type Props = { day: string; now: string; activity?: { track: Track; done: boolean } };
	let { day, now, activity }: Props = $props();
</script>

<span
	class={[
		'mx-auto grid size-10 place-items-center rounded-full tabular-nums',
		activity?.done && 'bg-primary text-primary-foreground',
		activity && !activity.done && 'border-2 border-primary text-link',
		!activity && (day > now ? 'text-muted-foreground' : 'bg-secondary'),
		day === now && 'outline-2 outline-offset-2 outline-foreground'
	]}
>
	{#if activity}
		<TrackIcon track={activity.track} weight={activity.done ? 'fill' : 'bold'} class="size-5" />
		<span class="sr-only">{Number(day.slice(8))}, {activity.done ? 'selesai' : 'belum selesai'}</span>
	{:else}
		{Number(day.slice(8))}
	{/if}
</span>
