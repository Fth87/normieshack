<script lang="ts">
	import ChevronRight from 'phosphor-svelte/lib/CaretRightIcon';
	import Plus from 'phosphor-svelte/lib/PlusIcon';
	import { LEVELS, TARGET_MINUTES, TRACKS, type Problem, type Track } from '#lib/catalog/index.js';
	import TrackIcon from '#lib/components/track-icon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>Record practice</title></svelte:head>

{#snippet row(problem: Problem)}
	<li>
		<a class="group flex items-center gap-4 py-3" href="/problems/{problem.id}">
			<span class="grid size-11 shrink-0 place-items-center rounded-full bg-secondary"><TrackIcon track={problem.track} class="size-5" /></span>
			<span class="min-w-0 flex-1">
				<span class="block font-semibold group-hover:text-link">{problem.title}</span>
				<span class="text-sm text-muted-foreground">{TRACKS[problem.track]}, {LEVELS[problem.level].toLowerCase()}, target {TARGET_MINUTES[problem.level]} min</span>
			</span>
			<ChevronRight class="size-5 text-muted-foreground" aria-hidden="true" />
		</a>
	</li>
{/snippet}

<div class="panel sm:mx-auto max-w-xl">
	<h1 class="text-2xl font-bold">Choose a problem to record</h1>
	{#if data.recommended}
		<h2 class="mt-6 font-bold">Today's pick</h2>
		<ul>{@render row(data.recommended)}</ul>
	{/if}
	{#if data.unfinished.length}
		<h2 class="mt-4 border-t pt-5 font-bold">Not finished</h2>
		<ul>{#each data.unfinished as problem (problem.id)}{@render row(problem)}{/each}</ul>
	{/if}
	<h2 class="mt-4 border-t pt-5 font-bold">Browse by track</h2>
	<ul class="mt-3 grid grid-cols-3 gap-y-5 sm:grid-cols-6">
		{#each Object.entries(TRACKS) as [key, label] (key)}
			<li>
				<a class="group flex flex-col items-center gap-2 text-center text-sm" href="/problems?track={key}">
					<span class="grid size-14 place-items-center rounded-full bg-secondary group-hover:text-link"><TrackIcon track={key as Track} class="size-6" /></span>{label}
				</a>
			</li>
		{/each}
		<li>
			<a class="group flex flex-col items-center gap-2 text-center text-sm" href="/problems/new">
				<span class="grid size-14 place-items-center rounded-full border-2 border-dashed border-input group-hover:text-link"><Plus class="size-6" aria-hidden="true" /></span>Your own
			</a>
		</li>
	</ul>
</div>
