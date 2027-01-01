<script lang="ts">
	import { LEVELS, TRACKS } from '#lib/catalog/index.js';
	import { addDays, formatDay, formatMinutes, OUTCOMES, type Outcome } from '#lib/plan.js';
	import type { FeedItem } from '#lib/server/data.js';
	import { PHASES } from '#lib/timer.js';
	import Avatar from './avatar.svelte';
	import Stat from './stat.svelte';
	import TrackIcon from './track-icon.svelte';

	let { item, name, now }: { item: FeedItem; name: string; now: string } = $props();
	const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });
	const date = $derived(
		item.day === now
			? `Today at ${clock.format(new Date(item.created_at))}`
			: item.day === addDays(now, -1)
				? 'Yesterday'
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
		<a class="link ml-auto py-2 text-sm" href="/problems/{item.id}/share?date={item.day}" aria-label="Share activity {item.title}">Share</a>
		<a class="link py-2 text-sm" href="/problems/{item.id}/save?date={item.day}" aria-label="Edit activity {item.title}">Edit</a>
	</div>
	<h3 class="mt-3 text-xl font-bold"><a class="hover:text-link" href="/problems/{item.id}">{item.title}</a></h3>
	<dl class="mt-2 flex flex-wrap gap-x-7 gap-y-2">
		{#if item.minutes}<Stat label={PHASES.try} value={formatMinutes(item.minutes)} />{/if}
		{#if item.study_minutes}<Stat label={PHASES.study} value={formatMinutes(item.study_minutes)} />{/if}
		<Stat label="Level" value={LEVELS[item.level]} />
		<Stat label="Result" value={item.outcome ? OUTCOMES[item.outcome as Outcome] : 'Not finished'} />
	</dl>
	{#if item.code}
		<!-- Takes the place of the map on Strava: an excerpt of the written solution. -->
		<a class="-mx-4 mt-4 block overflow-hidden bg-[light-dark(#1d1d1b,#2b2b28)] px-4 py-4 text-[#f3f3f1] sm:mx-0 sm:rounded-md" href="/problems/{item.id}" aria-label="Open solution for {item.title}">
			<pre class="overflow-hidden text-sm leading-relaxed" style="tab-size: 4"><code>{item.code}</code></pre>
		</a>
	{:else if item.excerpt}
		<p class="mt-3 line-clamp-3">{item.excerpt}</p>
	{/if}
</article>
