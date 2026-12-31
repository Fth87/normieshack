<script lang="ts">
	import ChevronLeft from 'phosphor-svelte/lib/CaretLeftIcon';
	import ChevronRight from 'phosphor-svelte/lib/CaretRightIcon';
	import Flame from 'phosphor-svelte/lib/FireIcon';
	import Trophy from 'phosphor-svelte/lib/TrophyIcon';
	import { TRACKS, type Track } from '#lib/catalog/index.js';
	import DayCell from '#lib/components/day-cell.svelte';
	import Stat from '#lib/components/stat.svelte';
	import TrackIcon from '#lib/components/track-icon.svelte';
	import WeekChart from '#lib/components/week-chart.svelte';
	import YouTabs from '#lib/components/you-tabs.svelte';
	import { addDays, formatDay, formatMinutes, plural, weekday } from '#lib/plan.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const first = $derived(`${data.month}-01`);
	const previous = $derived(addDays(first, -1).slice(0, 7));
	const following = $derived(addDays(`${data.month}-28`, 7).slice(0, 7));
	const monthName = (month: string) => formatDay(`${month}-01`, { month: 'long', year: 'numeric' });
	const link = (month: string, track = data.track) => `/profile?${new URLSearchParams({ month, ...(track && { track }) })}`;
	// Weeks start on Monday.
	const weeks = $derived.by(() => {
		const cells: (string | null)[] = Array((weekday(first) + 6) % 7).fill(null);
		for (let day = first; day.startsWith(data.month); day = addDays(day, 1)) cells.push(day);
		while (cells.length % 7) cells.push(null);
		return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
	});
	const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
</script>

<svelte:head><title>Profile</title></svelte:head>

<YouTabs />
<h1 class="sr-only">Profile</h1>

<div class="grid items-start gap-3 sm:gap-5 lg:grid-cols-[1fr_18rem]">
	<div class="grid gap-3 sm:gap-5">
		<section class="panel" aria-label="Practice time per week">
			<nav class="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Filter by track" data-sveltekit-reset="false">
				{#each [['', 'All'], ...Object.entries(TRACKS)] as [key, label] (key)}
					<a
						class="flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-input px-3 text-sm font-semibold hover:bg-muted aria-[current]:border-link aria-[current]:text-link"
						href={link(data.month, key)}
						aria-current={data.track === key ? 'true' : undefined}
					>
						{#if key}<TrackIcon track={key as Track} class="size-4" />{/if}{label}
					</a>
				{/each}
			</nav>
			<WeekChart weeks={data.weeks} />
		</section>

		<section class="panel" aria-labelledby="month">
			<div class="flex items-center justify-between gap-4">
				<h2 id="month" class="text-xl font-bold">{monthName(data.month)}</h2>
				<nav class="flex gap-1" aria-label="Change month" data-sveltekit-reset="false">
					<a class="grid size-10 place-items-center rounded-full hover:bg-muted" href={link(previous)} aria-label={monthName(previous)}><ChevronLeft class="size-5" aria-hidden="true" /></a>
					<a class="grid size-10 place-items-center rounded-full hover:bg-muted" href={link(following)} aria-label={monthName(following)}><ChevronRight class="size-5" aria-hidden="true" /></a>
				</nav>
			</div>
			<div class="mt-2 flex items-center gap-6">
				<Flame weight={data.streak.weekly.current ? 'fill' : 'regular'} class={['size-10 shrink-0', data.streak.weekly.current ? 'text-primary' : 'text-muted-foreground']} aria-hidden="true" />
				<dl class="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
					<Stat large label="Daily streak" value={plural(data.streak.daily.current, 'day')} />
					<Stat large label="Weekly streak" value={plural(data.streak.weekly.current, 'week')} />
					<Stat large label="Longest daily" value={plural(data.streak.daily.longest, 'day')} />
					<Stat large label="Longest weekly" value={plural(data.streak.weekly.longest, 'week')} />
				</dl>
			</div>
			<table class="mt-5 w-full table-fixed text-center">
				<thead>
					<tr>{#each names as name (name)}<th class="pb-2 text-xs font-normal text-muted-foreground" scope="col"><abbr class="no-underline" title={name}>{name.slice(0, 3)}</abbr></th>{/each}</tr>
				</thead>
				<tbody>
					{#each weeks as week, i (i)}
						<tr>
							{#each week as day, j (j)}
								<td class="py-1.5" aria-current={day === data.now ? 'date' : undefined}>
									{#if day}<DayCell {day} now={data.now} activity={data.days[day]} />{/if}
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
			<p class="mt-3 text-sm text-muted-foreground">A filled circle means finished, an outline means not finished. Both count toward your streaks. One activity is enough to keep the day and the week.</p>
		</section>
	</div>

	<aside class="grid gap-3 sm:gap-5">
		<section class="panel" aria-labelledby="tracks">
			<h2 id="tracks" class="font-bold">Problems solved</h2>
			<ul class="mt-3 space-y-4">
				{#each data.tracks as track (track.key)}
					<li>
						<a class="group block" href="/problems?track={track.key}">
							<span class="flex justify-between gap-4"><span class="group-hover:text-link">{track.label}</span><span class="text-sm tabular-nums">{track.done} of {track.total}</span></span>
							<span class="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-secondary"><span class="block h-full bg-primary" style:width="{(track.done / track.total) * 100}%"></span></span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
		<section class="panel" aria-labelledby="records">
			<h2 id="records" class="font-bold">Personal records</h2>
			{#if data.records.length}
				<ul class="mt-2">
					{#each data.records as record (record.label)}
						<li>
							<a class="group flex items-center gap-3 py-2" href="/problems/{record.id}">
								<Trophy weight="fill" class="size-5 shrink-0 text-link" aria-hidden="true" />
								<span class="min-w-0 flex-1"><span class="block text-sm text-muted-foreground">Fastest {record.label.toLowerCase()}</span><span class="block truncate group-hover:text-link">{record.title}</span></span>
								<span class="text-lg font-semibold">{formatMinutes(record.minutes)}</span>
							</a>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="mt-2 text-sm text-muted-foreground">Records appear once you solve a problem on your own with the timer.</p>
			{/if}
		</section>
		{#if data.upcoming.length}
			<section class="panel" aria-labelledby="reviews">
				<h2 id="reviews" class="font-bold">Upcoming reviews</h2>
				<ul class="mt-2">
					{#each data.upcoming as item (item.id)}
						<li>
							<a class="group grid grid-cols-[3.5rem_1fr] gap-x-2 py-2" href="/problems/{item.id}">
								<span class="text-sm leading-6 text-muted-foreground">{formatDay(item.day, { day: 'numeric', month: 'short' })}</span>
								<span class="group-hover:text-link">{item.title}</span>
							</a>
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	</aside>
</div>
