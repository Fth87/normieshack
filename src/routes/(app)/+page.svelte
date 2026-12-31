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
	import kopi from '#lib/assets/kopi.svg';
	import { formatDay } from '#lib/plan.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const next = $derived(data.active ? undefined : data.plan.at(0)?.problem);
	const upcoming = $derived(data.plan.slice(data.active ? 0 : 1));
	const others = $derived(data.unfinished.filter((p) => p.id !== data.current?.id).slice(0, 5));
	const review = $derived(data.reviews.at(0));
</script>

<svelte:head><title>Beranda</title></svelte:head>

<h1 class="sr-only">Beranda</h1>
<div class="grid items-start gap-3 sm:gap-5 md:grid-cols-[1fr_18rem] lg:grid-cols-[14rem_1fr_18rem]">
	<aside class="panel mt-8 hidden text-center lg:block" aria-label="Profil">
		<Avatar name={data.name} class="mx-auto -mt-12 size-16 border-4 border-background text-2xl" />
		<p class="mt-2 truncate text-xl font-bold">{data.name}</p>
		<dl class="mt-4 grid grid-cols-3">
			<Stat label="Aktivitas" value={data.counts.activities} />
			<Stat label="Selesai" value={data.counts.solved} />
			<Stat label="Streak" value={data.streak.current} />
		</dl>
		<a class="link mt-5 block border-t pt-4 text-sm" href="/progres">Lihat progres</a>
	</aside>

	<div class="grid gap-3 sm:gap-5">
		<section class="panel" aria-labelledby="streak">
			<div class="flex items-center justify-between gap-4">
				<h2 id="streak" class="flex items-center gap-2 text-xl font-bold">
					<Flame weight={data.streak.current ? 'fill' : 'regular'} class={['size-6', data.streak.current ? 'text-primary' : 'text-muted-foreground']} aria-hidden="true" />
					{data.streak.current ? `Streak ${data.streak.current} hari` : 'Belum ada streak'}
				</h2>
				<a class="link py-1 text-sm" href="/progres">Kalender</a>
			</div>
			<ol class="mt-4 grid grid-cols-7">
				{#each data.week as { day, activity } (day)}
					<li class="text-center">
						<span class="mb-1.5 block text-xs text-muted-foreground">{formatDay(day, { weekday: 'short' })}</span>
						<DayCell {day} now={data.now} {activity} />
					</li>
				{/each}
			</ol>
			{#if !data.active}<p class="mt-4 text-sm text-muted-foreground">Rekam satu soal hari ini. Belum selesai pun tetap dihitung.</p>{/if}
		</section>

		{#if data.current ?? next}
			{const problem = $derived((data.current ?? next)!)}
			<section class="panel" aria-labelledby="harian">
				<p class="flex items-center gap-1.5 text-sm text-muted-foreground">
					<TrackIcon track={problem.track} class="size-4" />{data.current ? 'Sedang dikerjakan' : 'Rekomendasi hari ini'}, {TRACKS[problem.track]}
				</p>
				<h2 id="harian" class="mt-1 text-2xl font-bold">{problem.title}</h2>
				<dl class="mt-2 flex gap-7">
					<Stat label="Target" value="{TARGET_MINUTES[problem.level]}m" />
					<Stat label="Tingkat" value={LEVELS[problem.level]} />
				</dl>
				<Button class="mt-5 h-12 w-full" href="/soal/{problem.id}">{data.current ? 'Lanjutkan' : 'Kerjakan soal ini'}</Button>
				{#if !data.current}
					<p class="mt-3 flex flex-wrap justify-center gap-x-8">
						<a class="link py-1" href="/soal">Pilih soal lain</a>
						<a class="link py-1" href="/soal/baru">Masukkan soal sendiri</a>
					</p>
				{/if}
			</section>
		{:else if !data.active}
			<section class="panel">
				<h2 class="text-2xl font-bold">Tidak ada soal baru lagi</h2>
				<p class="mt-2"><a class="link" href="/soal/baru">Masukkan soal sendiri</a> atau ulangi yang <a class="link" href="/soal?status=ulang">belum bisa sendiri</a>.</p>
			</section>
		{/if}

		{#if review}
			<section class="panel" aria-labelledby="ulang">
				<h2 id="ulang" class="text-lg font-bold">Ingat lagi{data.reviews.length > 1 ? `, ${data.reviews.length} soal` : ''}</h2>
				<p class="mt-1">Apa ide kunci <a class="link" href="/soal/{review.problem.id}">{review.problem.title}</a>? Jawab di kepala dulu.</p>
				{#key review.problem.id}
					<details class="mt-2">
						<summary class="w-fit cursor-pointer py-1 font-semibold">Lihat jawabannya</summary>
						<p class="mt-2 whitespace-pre-line">{review.keyIdea || review.problem.hint || 'Kamu belum menulis ide kunci untuk soal ini.'}</p>
						<form class="mt-4 grid grid-cols-2 gap-3" method="POST" action="?/ingat" {@attach enhance()}>
							<input type="hidden" name="id" value={review.problem.id} />
							<Button type="submit" variant="outline" class="h-11 text-base" name="hasil" value="ingat">Ingat</Button>
							<Button type="submit" variant="outline" class="h-11 text-base" name="hasil" value="lupa">Lupa</Button>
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
				<img src={kopi} alt="" width="925" height="716" class="mx-auto h-40 w-auto" />
				<p class="mx-auto mt-4 max-w-xs">Aktivitasmu akan muncul di sini setelah soal pertama direkam.</p>
			</div>
		{/each}
		{#if data.counts.activities > data.feed.length}
			<a class="link py-3 text-center" href="/aktivitas">Lihat semua aktivitas</a>
		{/if}
	</div>

	<aside class="grid gap-3 sm:gap-5">
		{#if others.length}
			<section class="panel" aria-labelledby="lanjut">
				<h2 id="lanjut" class="font-bold">Belum selesai</h2>
				<ul class="mt-2">
					{#each others as problem (problem.id)}
						<li><a class="flex items-center gap-3 py-2 hover:text-link" href="/soal/{problem.id}"><TrackIcon track={problem.track} class="size-5 shrink-0" />{problem.title}</a></li>
					{/each}
				</ul>
			</section>
		{/if}
		{#if upcoming.length}
			<section class="panel" aria-labelledby="berikutnya">
				<h2 id="berikutnya" class="font-bold">Rekomendasi berikutnya</h2>
				<ol class="mt-2">
					{#each upcoming as { day, problem } (problem.id)}
						<li>
							<a class="group flex gap-3 py-2" href="/soal/{problem.id}">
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
