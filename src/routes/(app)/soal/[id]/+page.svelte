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
	const siteName = $derived({ 'leetcode.com': 'LeetCode', 'neetcode.io': 'NeetCode' }[site] ?? site);
	let startForm: HTMLFormElement;
	let recorder = $state<Recorder>();

	/** Hari sudah terhitung begitu soal direkam atau solusinya mulai ditulis. */
	const markToday = () => {
		if (!data.activeToday) startForm.requestSubmit();
	};
</script>

<svelte:head><title>{problem.title}</title></svelte:head>

<form class="hidden" method="POST" action="?/mulai" bind:this={startForm} {@attach enhance(() => ({ update }) => update({ reset: false }))}></form>

{#key problem.id}
	<div class="grid items-start gap-3 sm:gap-5 lg:grid-cols-[1fr_18rem]">
		<div class="grid min-w-0 gap-3 sm:gap-5">
			<section class="panel">
				<p class="flex items-center gap-1.5 text-sm text-muted-foreground">
					<TrackIcon track={problem.track} class="size-4" />{TRACKS[problem.track]}{problem.number ? `, nomor ${problem.number}` : ''}
					{#if problem.custom}<a class="link ml-auto py-1" href="/soal/{problem.id}/ubah">Ubah soal</a>{/if}
				</p>
				<h1 class="mt-1 text-3xl font-bold">{problem.title}</h1>
				<dl class="mt-3 flex flex-wrap gap-x-7 gap-y-3">
					<Stat label="Tingkat" value={LEVELS[problem.level]} />
					{#if data.minutes}<Stat label="Total waktu" value={formatMinutes(data.minutes)} />{/if}
					{#if data.attempt}<Stat label="Hasil" value={OUTCOMES[data.attempt.outcome as Outcome]} />{/if}
				</dl>
				{#if problem.prompt}<p class="mt-5 text-lg leading-relaxed whitespace-pre-line">{problem.prompt}</p>{/if}
				{#if problem.url}
					<Button class="mt-5 h-12 w-full sm:w-auto sm:px-8" href={problem.url} target="_blank" rel="noopener noreferrer" onclick={() => recorder?.start()}>Kerjakan di {siteName}</Button>
				{/if}
				{#if form?.message}<p class="mt-3 text-sm text-destructive" role="alert">{form.message}</p>{/if}
			</section>

			<section class="panel" aria-labelledby="solusi">
				<h2 id="solusi" class="mb-1 text-xl font-bold">Solusiku</h2>
				<Editor note={data.note} {problem} onsaved={markToday} label="Solusi {problem.title}" placeholder="Tulis cara berpikirmu, lalu kodenya. Ketik ``` untuk blok kode." />
			</section>
		</div>

		<aside class="grid gap-3 sm:gap-5">
			{#if problem.hint}
				<section class="panel" aria-labelledby="mentok">
					<h2 id="mentok" class="font-bold">Kalau mentok</h2>
					{#if problem.topic}
						<details class="mt-2">
							<summary class="cursor-pointer py-1.5">Topik</summary>
							<p class="pb-2">{problem.topic}</p>
						</details>
					{/if}
					<details>
						<summary class="cursor-pointer py-1.5">Petunjuk</summary>
						<p class="pb-2">{problem.hint}</p>
					</details>
					{#if problem.video}
						<details>
							<summary class="cursor-pointer py-1.5">Video solusi</summary>
							<p class="pb-2"><a class="link" href={problem.video} target="_blank" rel="noopener noreferrer">Tonton di YouTube</a>, tutup, lalu tulis ulang dari nol.</p>
						</details>
					{/if}
				</section>
			{/if}
			<section class="panel" aria-labelledby="hasil">
				<h2 id="hasil" class="font-bold">Hasil latihan</h2>
				{#if data.attempt}
					{#if data.attempt.key_idea}<p class="mt-2 whitespace-pre-line">{data.attempt.key_idea}</p>{/if}
					<p class="mt-2 text-sm text-muted-foreground">
						Selesai {formatDay(data.attempt.solved_on)}. {data.attempt.next_review ? `Ditanya lagi ${formatDay(data.attempt.next_review)}.` : 'Sudah melekat, tidak ditanya lagi.'}
					</p>
					<a class="link mt-2 inline-block py-1" href="/soal/{problem.id}/simpan?tanggal={data.attempt.solved_on}">Ubah hasil</a>
				{:else}
					<p class="mt-2 text-sm text-muted-foreground">Tekan Mulai untuk merekam. Kalau sudah dikerjakan tanpa timer, catat langsung.</p>
					<a class="link mt-2 inline-block py-1" href="/soal/{problem.id}/simpan">Catat tanpa timer</a>
				{/if}
			</section>
		</aside>
	</div>
	<Recorder bind:this={recorder} id={problem.id} target={TARGET_MINUTES[problem.level]} onstart={markToday} />
{/key}
