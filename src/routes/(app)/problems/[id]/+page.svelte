<script lang="ts">
	import { enhance } from '$app/forms';
	import { LEVELS, TARGET_MINUTES, TRACKS } from '#lib/catalog/index.js';
	import Editor from '#lib/components/editor.svelte';
	import Recorder from '#lib/components/recorder.svelte';
	import Stat from '#lib/components/stat.svelte';
	import TrackIcon from '#lib/components/track-icon.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { formatDay, formatMinutes, OUTCOMES, type Outcome } from '#lib/plan.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const problem = $derived(data.problem);
	const site = $derived(problem.url ? new URL(problem.url).hostname.replace(/^www\./, '') : '');
	const siteName = $derived({ 'leetcode.com': 'LeetCode', 'neetcode.io': 'NeetCode', 'deep-ml.com': 'Deep-ML' }[site] ?? site);
	let startForm: HTMLFormElement;
	let recorder = $state<Recorder>();

	/** The day counts as soon as you record a problem or start writing its solution. */
	const markToday = () => {
		if (!data.activeToday) startForm.requestSubmit();
	};
</script>

<svelte:head><title>{problem.title}</title></svelte:head>

<form class="hidden" method="POST" action="?/start" bind:this={startForm} {@attach enhance(() => ({ update }) => update({ reset: false }))}></form>

{#key problem.id}
	<div class="grid items-start gap-3 sm:gap-5 lg:grid-cols-[1fr_18rem]">
		<div class="grid min-w-0 gap-3 sm:gap-5">
			<section class="panel">
				<p class="flex items-center gap-1.5 text-sm text-muted-foreground">
					<TrackIcon track={problem.track} class="size-4" />{TRACKS[problem.track]}{problem.number ? `, no. ${problem.number}` : ''}
					{#if problem.custom}<a class="link ml-auto py-1" href="/problems/{problem.id}/edit">Edit problem</a>{/if}
				</p>
				<h1 class="mt-1 text-3xl font-bold">{problem.title}</h1>
				<dl class="mt-3 flex flex-wrap gap-x-7 gap-y-3">
					<Stat label="Level" value={LEVELS[problem.level]} />
					{#if data.minutes}<Stat label="Total time" value={formatMinutes(data.minutes)} />{/if}
					{#if data.attempt}<Stat label="Result" value={OUTCOMES[data.attempt.outcome as Outcome]} />{/if}
				</dl>
				{#if problem.prompt}<p class="mt-5 text-lg leading-relaxed whitespace-pre-line">{problem.prompt}</p>{/if}
				{#if problem.url}
					<Button class="mt-5 h-12 w-full sm:w-auto sm:px-8" href={problem.url} target="_blank" rel="noopener noreferrer" onclick={() => recorder?.start()}>Solve on {siteName}</Button>
				{/if}
				{#if form?.message}<p class="mt-3 text-sm text-destructive" role="alert">{form.message}</p>{/if}
			</section>

			<section class="panel" aria-labelledby="solution">
				<h2 id="solution" class="mb-1 text-xl font-bold">My solution</h2>
				<Editor note={data.note} {problem} onsaved={markToday} label="Solution for {problem.title}" placeholder="Write down your thinking, then the code. Type ``` for a code block." />
			</section>
		</div>

		<aside class="grid gap-3 sm:gap-5">
			{#if problem.hint || problem.topic}
				<section class="panel" aria-labelledby="stuck">
					<h2 id="stuck" class="font-bold">If you're stuck</h2>
					{#if problem.topic}
						<details class="mt-2">
							<summary class="cursor-pointer py-1.5">Topic</summary>
							<p class="pb-2">{problem.topic}</p>
						</details>
					{/if}
					{#if problem.hint}
						<details>
							<summary class="cursor-pointer py-1.5">Hint</summary>
							<p class="pb-2">{problem.hint}</p>
						</details>
					{/if}
					{#if problem.video}
						<details>
							<summary class="cursor-pointer py-1.5">Solution video</summary>
							<p class="pb-2"><a class="link" href={problem.video} target="_blank" rel="noopener noreferrer">Watch it on YouTube</a>, close it, then rewrite the solution from scratch.</p>
						</details>
					{/if}
				</section>
			{/if}
			<section class="panel" aria-labelledby="result">
				<h2 id="result" class="font-bold">Practice result</h2>
				{#if data.attempt}
					{#if data.attempt.key_idea}<p class="mt-2 whitespace-pre-line">{data.attempt.key_idea}</p>{/if}
					<p class="mt-2 text-sm text-muted-foreground">
						Solved on {formatDay(data.attempt.solved_on)}. {data.attempt.next_review ? `You will be asked again on ${formatDay(data.attempt.next_review)}.` : 'It stuck, so you will not be asked again.'}
					</p>
					<a class="link mt-2 inline-block py-1" href="/problems/{problem.id}/save?date={data.attempt.solved_on}">Edit result</a>
				{:else}
					<p class="mt-2 text-sm text-muted-foreground">Press Start to record. Already solved it without the timer? Log it directly.</p>
					<a class="link mt-2 inline-block py-1" href="/problems/{problem.id}/save">Log without timer</a>
				{/if}
			</section>
		</aside>
	</div>
	<Recorder bind:this={recorder} id={problem.id} target={TARGET_MINUTES[problem.level]} onstart={markToday} />
{/key}
