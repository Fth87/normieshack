<script lang="ts">
	import { enhance } from '$app/forms';
	import { onMount } from 'svelte';
	import { TRACKS } from '#lib/catalog/index.js';
	import TrackIcon from '#lib/components/track-icon.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { RadioGroup, RadioGroupItem } from '#lib/components/ui/radio-group/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { OUTCOMES } from '#lib/plan.js';
	import { PHASES, readTimer, spent, toMinutes, writeTimer, type Phase } from '#lib/timer.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const options = { progress: 'Belum selesai', ...OUTCOMES };
	const values = $derived(
		form?.values ?? {
			outcome: data.activity?.outcome ?? '',
			minutes: String(data.activity?.minutes ?? ''),
			study_minutes: String(data.activity?.study_minutes ?? ''),
			key_idea: data.keyIdea,
			day: data.day
		}
	);
	const phases = [{ phase: 'try', name: 'minutes' }, { phase: 'study', name: 'study_minutes' }] as const;
	let recorded = $state<Record<Phase, number | string>>();
	let busy = $state(false);

	onMount(() => {
		if (data.day !== data.now) return;
		const timer = readTimer(data.problem.id);
		// Ditambahkan ke waktu yang sudah tersimpan hari ini.
		const sum = (phase: Phase, saved?: number | null) => Math.min(999, (saved ?? 0) + toMinutes(spent(timer, phase))) || '';
		recorded = { try: sum('try', data.activity?.minutes), study: sum('study', data.activity?.study_minutes) };
	});

	const submit = enhance(({ action, cancel }) => {
		if (action.search === '?/hapus' && !confirm('Hapus aktivitas ini? Solusi yang kamu tulis tidak ikut terhapus.')) return cancel();
		busy = true;
		return async ({ result, update }) => {
			if (result.type === 'redirect' && data.day === data.now) writeTimer(data.problem.id, null);
			await update({ reset: false });
			busy = false;
		};
	});
</script>

<svelte:head><title>Simpan aktivitas</title></svelte:head>

<div class="panel sm:mx-auto max-w-xl">
	<div class="flex items-center justify-between gap-4">
		<h1 class="text-2xl font-bold">Simpan aktivitas</h1>
		<a class="link py-1" href="/soal/{data.problem.id}">Kembali</a>
	</div>
	<p class="mt-4 text-xl font-semibold">{data.problem.title}</p>
	<p class="flex items-center gap-1.5 text-sm text-muted-foreground"><TrackIcon track={data.problem.track} class="size-4" />{TRACKS[data.problem.track]}</p>

	<form class="mt-6 space-y-6" method="POST" action="?/simpan" {@attach submit}>
		<input type="hidden" name="from" value={data.day} />
		<div>
			<h2 id="hasil" class="mb-2 font-semibold">Bagaimana hasilnya?</h2>
			<RadioGroup name="outcome" value={values.outcome} aria-labelledby="hasil" aria-describedby="outcome-error" class="gap-0 divide-y rounded-md border border-input">
				{#each Object.entries(options) as [value, label] (value)}
					<div class="flex items-center gap-3 px-3">
						<RadioGroupItem {value} id="outcome-{value}" />
						<Label class="flex-1 py-3 text-base font-normal" for="outcome-{value}">{label}</Label>
					</div>
				{/each}
			</RadioGroup>
			{#if form?.errors.outcome}<p id="outcome-error" class="mt-1.5 text-sm text-destructive">{form.errors.outcome}</p>{/if}
		</div>
		<div class="space-y-1.5">
			<Label for="key_idea">Ide kunci dalam satu kalimat</Label>
			<Textarea id="key_idea" name="key_idea" maxlength={1000} value={values.key_idea} aria-describedby="key-help" />
			<p id="key-help" class="text-sm text-muted-foreground">Kalau soalnya selesai, ini yang ditanyakan lagi saat pengulangan.</p>
			{#if form?.errors.key_idea}<p class="text-sm text-destructive">{form.errors.key_idea}</p>{/if}
		</div>
		<div class="grid grid-cols-2 gap-4">
			{#each phases as { phase, name } (name)}
				<div class="space-y-1.5">
					<Label for={name}>{PHASES[phase]} (menit)</Label>
					<Input class="h-11" id={name} {name} type="number" inputmode="numeric" min="1" max="999" value={form?.values[name] ?? recorded?.[phase] ?? values[name]} />
					{#if form?.errors[name]}<p class="text-sm text-destructive">{form.errors[name]}</p>{/if}
				</div>
			{/each}
		</div>
		<div class="space-y-1.5">
			<Label for="day">Tanggal</Label>
			<Input class="h-11" id="day" name="day" type="date" required max={data.now} value={values.day} />
			{#if form?.errors.day}<p class="text-sm text-destructive">{form.errors.day}</p>{/if}
		</div>
		{#if form?.message}<p class="text-sm text-destructive" role="alert">{form.message}</p>{/if}
		<Button type="submit" class="h-12 w-full" disabled={busy}>Simpan aktivitas</Button>
	</form>
	{#if data.activity}
		<form class="mt-4 text-center" method="POST" action="?/hapus" {@attach submit}>
			<input type="hidden" name="from" value={data.day} />
			<button class="py-2 font-semibold text-destructive hover:underline" disabled={busy}>Hapus aktivitas</button>
		</form>
	{/if}
</div>
