<script lang="ts">
	import UserPen from 'phosphor-svelte/lib/UserCirclePlusIcon';
	import { LEVELS, TRACKS, type Track } from '#lib/catalog/index.js';
	import TrackIcon from '#lib/components/track-icon.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { NativeSelect, NativeSelectOption } from '#lib/components/ui/native-select/index.js';
	import { OUTCOMES, type Outcome } from '#lib/plan.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>Problems</title></svelte:head>

<div class="panel sm:mx-auto max-w-4xl">
<div class="flex items-center justify-between gap-4">
	<h1 class="text-2xl font-bold">Problems</h1>
	<Button class="h-10 px-4" href="/problems/new">Add problem</Button>
</div>

<nav class="-mx-4 mt-5 flex gap-1 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6" aria-label="Tracks">
	{#each data.tabs as tab (tab.key)}
		<a
			class="group flex w-24 shrink-0 flex-col items-center gap-1.5 text-center text-sm aria-[current]:font-semibold aria-[current]:text-link"
			href="/problems?track={tab.key}"
			aria-current={!data.q && tab.key === data.tab ? 'page' : undefined}
		>
			<span class="grid size-13 place-items-center rounded-full bg-secondary group-aria-[current]:bg-primary/15">
				{#if tab.key === 'custom'}<UserPen class="size-6" aria-hidden="true" />{:else}<TrackIcon track={tab.key as Track} class="size-6" />{/if}
			</span>
			<span>{tab.label}<span class="block text-xs font-normal text-muted-foreground tabular-nums">{tab.done}/{tab.total}</span></span>
		</a>
	{/each}
</nav>

{#if data.topics.length && !data.q}
	<nav class="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Topics" data-sveltekit-reset="false">
		{#each [{ name: '', total: 0, done: 0 }, ...data.topics] as topic (topic.name)}
			<a
				class="flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-input px-3 text-sm font-semibold hover:bg-muted aria-[current]:border-link aria-[current]:text-link"
				href="/problems?{new URLSearchParams({ track: data.tab, ...(topic.name && { topic: topic.name }), ...(data.status && { status: data.status }) })}"
				aria-current={data.topic === topic.name ? 'true' : undefined}
			>
				{topic.name || 'All topics'}{#if topic.name}<span class="font-normal text-muted-foreground tabular-nums">{topic.done}/{topic.total}</span>{/if}
			</a>
		{/each}
	</nav>
{/if}

<form class="mt-5 flex flex-wrap gap-3" role="search">
	<input type="hidden" name="track" value={data.tab} />
	{#if data.topic}<input type="hidden" name="topic" value={data.topic} />{/if}
	<Input class="h-10 w-full sm:w-72" type="search" name="q" value={data.q} placeholder="Search title or number" aria-label="Search title or number in every track" />
	<NativeSelect class="[&_select]:h-10" name="status" value={data.status} aria-label="Status" onchange={(event) => event.currentTarget.form?.requestSubmit()}>
		<NativeSelectOption value="">Any status</NativeSelectOption>
		<NativeSelectOption value="new">Not started</NativeSelectOption>
		<NativeSelectOption value="unfinished">Not finished</NativeSelectOption>
		<NativeSelectOption value="solved">Solved</NativeSelectOption>
		<NativeSelectOption value="retry">Needed help</NativeSelectOption>
	</NativeSelect>
	<Button type="submit" variant="outline" class="h-10 px-4">Search</Button>
</form>

{#if data.rows.length}
	<ul class="mt-5 divide-y border-t">
		{#each data.rows as row (row.id)}
			<li>
				<a class="grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-3 hover:text-link sm:grid-cols-[1fr_9rem_5rem]" href="/problems/{row.id}">
					<span>
						<span class="font-medium">{row.title}</span>
						{#if data.q || data.tab === 'custom'}
							<span class="ml-1 text-sm text-muted-foreground">{TRACKS[row.track]}</span>
						{:else if row.topic && (row.track !== 'algorithms' || row.outcome)}
							<!-- Algorithm topics stay hidden until solved, so you practice choosing the approach. -->
							<span class="ml-1 text-sm text-muted-foreground">{row.topic}</span>
						{/if}
					</span>
					<span class="col-start-1 row-start-2 text-sm text-link sm:col-start-2 sm:row-start-1">{row.outcome ? OUTCOMES[row.outcome as Outcome] : row.started ? 'Not finished' : ''}</span>
					<span class="text-right text-sm text-muted-foreground">{LEVELS[row.level]}</span>
				</a>
			</li>
		{/each}
	</ul>
{:else if data.q || data.status || data.topic}
	<p class="mt-8">No matching problems. <a class="link" href="/problems?track={data.tab}">Clear filters</a></p>
{:else}
	<p class="mt-8 max-w-prose">You haven't added any problems. The ones you add are recommended first on their track's day. <a class="link" href="/problems/new">Add your first problem</a></p>
{/if}
</div>
