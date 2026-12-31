<script lang="ts">
	import { LEVELS, TRACKS } from '#lib/catalog/index.js';
	import { addDays, formatDay, formatMinutes, OUTCOMES, type Outcome } from '#lib/plan.js';
	import type { FeedItem } from '#lib/server/data.js';
	import Avatar from './avatar.svelte';
	import Stat from './stat.svelte';
	import TrackIcon from './track-icon.svelte';

	let { item, name, now }: { item: FeedItem; name: string; now: string } = $props();
	const clock = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });
	const date = $derived(
		item.day === now
			? `Hari ini pukul ${clock.format(new Date(item.created_at))}`
			: item.day === addDays(now, -1)
				? 'Kemarin'
				: formatDay(item.day)
	);
</script>

<article class="panel">
	<div class="flex items-center gap-3">
		<Avatar {name} class="size-10" />
		<div class="min-w-0">
			<p class="truncate font-semibold">{name}</p>
			<p class="flex items-center gap-1.5 text-xs text-muted-foreground">
				<TrackIcon track={item.track} class="size-4" />{date}, {TRACKS[item.track]}
			</p>
		</div>
		<a class="link ml-auto py-2 text-sm" href="/soal/{item.id}/simpan?tanggal={item.day}" aria-label="Ubah aktivitas {item.title}">Ubah</a>
	</div>
	<h3 class="mt-3 text-xl font-bold"><a class="hover:text-link" href="/soal/{item.id}">{item.title}</a></h3>
	<dl class="mt-2 flex flex-wrap gap-x-7 gap-y-2">
		{#if item.minutes}<Stat label="Coba sendiri" value={formatMinutes(item.minutes)} />{/if}
		{#if item.study_minutes}<Stat label="Pelajari solusi" value={formatMinutes(item.study_minutes)} />{/if}
		<Stat label="Tingkat" value={LEVELS[item.level]} />
		<Stat label="Hasil" value={item.outcome ? OUTCOMES[item.outcome as Outcome] : 'Belum selesai'} />
	</dl>
	{#if item.code}
		<!-- Pengganti peta di Strava: potongan solusi yang ditulis. -->
		<a class="-mx-4 mt-4 block overflow-hidden bg-[light-dark(#1d1d1b,#2b2b28)] px-4 py-4 text-[#f3f3f1] sm:mx-0 sm:rounded-md" href="/soal/{item.id}" aria-label="Buka solusi {item.title}">
			<pre class="overflow-hidden text-sm leading-relaxed" style="tab-size: 4"><code>{item.code}</code></pre>
		</a>
	{:else if item.excerpt}
		<p class="mt-3 line-clamp-3">{item.excerpt}</p>
	{/if}
</article>
