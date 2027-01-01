<script lang="ts">
	import { enhance } from '$app/forms';
	import Flame from 'phosphor-svelte/lib/FireIcon';
	import { LEVELS, TARGET_MINUTES, TRACKS } from '#lib/catalog/index.js';
	import ActivityCard from '#lib/components/activity-card.svelte';
	import Avatar from '#lib/components/avatar.svelte';
	import DayCell from '#lib/components/day-cell.svelte';
	import Stat from '#lib/components/stat.svelte';
	import TrackIcon from '#lib/components/track-icon.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import coffee from '#lib/assets/coffee.svg';
	import { formatDay, plural } from '#lib/plan.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const pick = $derived(data.active ? undefined : data.plan.at(0));
	const next = $derived(pick?.problem);
	const upcoming = $derived(data.plan.slice(data.active ? 0 : 1));
	const others = $derived(data.unfinished.filter((p) => p.id !== data.current?.id).slice(0, 5));
	const review = $derived(data.reviews.at(0));
</script>

<svelte:head><title>Home</title></svelte:head>

<h1 class="sr-only">Home</h1>
<div class="grid items-start gap-3 sm:gap-5 md:grid-cols-[1fr_18rem] lg:grid-cols-[14rem_1fr_18rem]">
	<aside class="panel mt-8 hidden text-center lg:block" aria-label="Profile">
		<Avatar name={data.name} class="mx-auto -mt-12 size-16 border-4 border-background text-2xl" />
		<p class="mt-2 truncate text-xl font-bold">{data.name}</p>
		<dl class="mt-4 grid grid-cols-3">
			<Stat label="Activities" value={data.counts.activities} />
			<Stat label="Solved" value={data.counts.solved} />
			<Stat label="Streak" value="{data.streak.daily.current}d" />
		</dl>
		<a class="link mt-5 block border-t pt-4 text-sm" href="/profile">See your progress</a>
	</aside>

	<div class="grid gap-3 sm:gap-5">
		<section class="panel" aria-labelledby="streak">
			<div class="flex items-center justify-between gap-4">
				<h2 id="streak" class="sr-only">Streaks</h2>
				<div class="flex items-center gap-4">
					<Flame weight={data.streak.weekly.current ? 'fill' : 'regular'} class={['size-9', data.streak.weekly.current ? 'text-primary' : 'text-muted-foreground']} aria-hidden="true" />
					<dl class="flex gap-6">
						<Stat label="Daily streak" value={plural(data.streak.daily.current, 'day')} />
						<Stat label="Weekly streak" value={plural(data.streak.weekly.current, 'week')} />
					</dl>
				</div>
				<a class="link py-1 text-sm" href="/profile">Calendar</a>
			</div>
			<ol class="mt-4 grid grid-cols-7">
				{#each data.week as { day, activity } (day)}
					<li class="text-center">
						<span class="mb-1.5 block text-xs text-muted-foreground">{formatDay(day, { weekday: 'short' })}</span>
						<DayCell {day} now={data.now} {activity} />
					</li>
				{/each}
			</ol>
			{#if !data.active}<p class="mt-4 text-sm text-muted-foreground">Record one problem today. It counts even if you don't finish it.</p>{/if}
		</section>

		{#if data.current ?? next}
			{const problem = $derived((data.current ?? next)!)}
			<section class="panel" aria-labelledby="daily">
				<p class="flex items-center gap-1.5 text-sm text-muted-foreground">
					<TrackIcon track={problem.track} class="size-4" />{data.current ? 'In progress' : "Today's pick"}, {TRACKS[problem.track]}
				</p>
				<h2 id="daily" class="mt-1 text-2xl font-bold">{problem.title}</h2>
				<dl class="mt-2 flex gap-7">
					<Stat label="Target" value="{TARGET_MINUTES[problem.level]}m" />
					<Stat label="Level" value={LEVELS[problem.level]} />
				</dl>
				<Button class="mt-5 h-12 w-full" href="/problems/{problem.id}">{data.current ? 'Continue' : 'Start this problem'}</Button>
				{#if !data.current}
					{#if pick?.weak}<p class="mt-3 text-sm text-muted-foreground">Picked from a topic that <a class="link" href="/profile#topics">needs work</a>.</p>{/if}
					<p class="mt-3 flex flex-wrap justify-center gap-x-8">
						<a class="link py-1" href="/problems">Choose another problem</a>
						<a class="link py-1" href="/problems/new">Add your own problem</a>
					</p>
				{/if}
			</section>
		{:else if !data.active}
			<section class="panel">
				<h2 class="text-2xl font-bold">No new problems left</h2>
				<p class="mt-2"><a class="link" href="/problems/new">Add your own problem</a>, or retry the ones you <a class="link" href="/problems?status=retry">couldn't solve on your own</a>.</p>
			</section>
		{/if}

		{#if review}
			<section class="panel" aria-labelledby="recall">
				<h2 id="recall" class="text-lg font-bold">Recall{data.reviews.length > 1 ? `, ${data.reviews.length} problems` : ''}</h2>
				<p class="mt-1">What's the key idea of <a class="link" href="/problems/{review.problem.id}">{review.problem.title}</a>? Answer in your head first.</p>
				{#key review.problem.id}
					<details class="mt-2">
						<summary class="w-fit cursor-pointer py-1 font-semibold">Show the answer</summary>
						<p class="mt-2 whitespace-pre-line">{review.keyIdea || review.problem.hint || "You haven't written a key idea for this problem."}</p>
						<form class="mt-4 grid grid-cols-2 gap-3" method="POST" action="?/review" {@attach enhance()}>
							<input type="hidden" name="id" value={review.problem.id} />
							<Button type="submit" variant="outline" class="h-11 text-base" name="result" value="remembered">Remembered</Button>
							<Button type="submit" variant="outline" class="h-11 text-base" name="result" value="forgot">Forgot</Button>
						</form>
					</details>
				{/key}
				{#if form?.message}<p class="mt-3 text-sm text-destructive" role="alert">{form.message}</p>{/if}
			</section>
		{/if}

		{#each data.feed as item (item.day + item.id)}
			<ActivityCard {item} name={data.name} now={data.now} />
		{:else}
			<div class="panel text-center">
				<img src={coffee} alt="" width="925" height="716" class="mx-auto h-40 w-auto" />
				<p class="mx-auto mt-4 max-w-xs">Your activities will show up here after you record your first problem.</p>
			</div>
		{/each}
		{#if data.counts.activities > data.feed.length}
			<a class="link py-3 text-center" href="/activities">See all activities</a>
		{/if}
	</div>

	<aside class="grid gap-3 sm:gap-5">
		{#if others.length}
			<section class="panel" aria-labelledby="unfinished">
				<h2 id="unfinished" class="font-bold">Not finished</h2>
				<ul class="mt-2">
					{#each others as problem (problem.id)}
						<li><a class="flex items-center gap-3 py-2 hover:text-link" href="/problems/{problem.id}"><TrackIcon track={problem.track} class="size-5 shrink-0" />{problem.title}</a></li>
					{/each}
				</ul>
			</section>
		{/if}
		{#if upcoming.length}
			<section class="panel" aria-labelledby="next">
				<h2 id="next" class="font-bold">Coming up</h2>
				<ol class="mt-2">
					{#each upcoming as { day, problem } (problem.id)}
						<li>
							<a class="group flex gap-3 py-2" href="/problems/{problem.id}">
								<TrackIcon track={problem.track} class="mt-0.5 size-5 shrink-0" />
								<span>
									<span class="block leading-snug group-hover:text-link">{problem.title}</span>
									<span class="text-sm text-muted-foreground">{formatDay(day, { weekday: 'long' })}, {TRACKS[problem.track]}</span>
								</span>
							</a>
						</li>
					{/each}
				</ol>
			</section>
		{/if}
	</aside>
</div>
