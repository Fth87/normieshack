<script lang="ts">
	import { goto } from '$app/navigation';
	import Pause from 'phosphor-svelte/lib/PauseIcon';
	import Play from 'phosphor-svelte/lib/PlayIcon';
	import Settings from 'phosphor-svelte/lib/SlidersHorizontalIcon';
	import Square from 'phosphor-svelte/lib/StopIcon';
	import { onMount, untrack } from 'svelte';
	import { PHASES, readTargets, readTimer, settle, spent, writeTargets, writeTimer, type Phase, type Timer } from '#lib/timer.js';

	let { id, target, onstart }: { id: string; target: number; onstart: () => void } = $props();
	const phases = Object.keys(PHASES) as Phase[];
	let timer = $state.raw<Timer>({ phase: 'try', startedAt: null, elapsed: { try: 0, study: 0 } });
	let targets = $state({ try: untrack(() => target), study: 20 });
	let now = $state(0);
	let settings = $state(false);
	let audio: AudioContext | undefined;

	const running = $derived(timer.startedAt !== null);
	const shown = $derived(spent(timer, timer.phase, now));
	const limit = $derived(targets[timer.phase] * 60000);
	const over = $derived(shown >= limit);
	const used = $derived(timer.elapsed.try + timer.elapsed.study > 0 || running);
	const message = $derived(
		over
			? timer.phase === 'try' ? "Time's up. Switch to Study solution if you're stuck." : "Study time's up. Save it, then take a break."
			: `${running ? 'Recording' : used ? 'Paused' : 'Ready'}, ${Math.ceil((limit - shown) / 60000)} min left`
	);
	const pad = (n: number) => String(n).padStart(2, '0');
	const clock = $derived.by(() => {
		const s = Math.floor(shown / 1000);
		return `${s >= 3600 ? `${Math.floor(s / 3600)}:` : ''}${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
	});

	onMount(() => {
		timer = readTimer(id);
		targets = readTargets(targets);
		now = Date.now();
		const tick = setInterval(() => {
			const before = over;
			now = Date.now();
			if (running && over && !before) beep();
		}, 500);
		return () => {
			clearInterval(tick);
			audio?.close();
		};
	});

	/** Audible even while you are in the LeetCode tab. */
	function beep() {
		if (!audio) return;
		for (const delay of [0, 0.35, 0.7]) {
			const tone = audio.createOscillator();
			const volume = audio.createGain();
			volume.gain.value = 0.15;
			tone.frequency.value = 880;
			tone.connect(volume).connect(audio.destination);
			tone.start(audio.currentTime + delay);
			tone.stop(audio.currentTime + delay + 0.18);
		}
	}

	function set(phase: Phase, run: boolean) {
		now = Date.now();
		timer = settle(timer, phase, run, now);
		writeTimer(id, timer);
	}
	export function start() {
		if (running) return;
		audio ??= new AudioContext();
		set(timer.phase, true);
		onstart();
	}
	const pause = () => set(timer.phase, false);
	function finish() {
		pause();
		goto(`/problems/${id}/save`);
	}
	function saveTargets(event: SubmitEvent) {
		event.preventDefault();
		writeTargets($state.snapshot(targets));
		settings = false;
	}
</script>

{#snippet round(label: string, Icon: typeof Play, act: () => void, main: boolean)}
	<button type="button" class="group flex flex-col items-center gap-1 text-xs font-semibold" onclick={act}>
		<span class={['grid size-13 place-items-center rounded-full', main ? 'bg-primary text-white group-hover:bg-[#e04900]' : 'bg-white text-[#1f1f1d] group-hover:bg-[#e0e0db]']}>
			<Icon weight="fill" class="size-6 fill-current" aria-hidden="true" />
		</span>
		{label}
	</button>
{/snippet}

<section class="fixed inset-x-0 bottom-0 z-20 bg-[light-dark(#1d1d1b,#2b2b28)] text-white [--ring:#fff]" aria-label="Record practice">
	<div class="h-1 bg-white/15" aria-hidden="true"><div class="h-full bg-primary" style:width="{Math.min(100, (shown / limit) * 100)}%"></div></div>
	<div class="mx-auto max-w-6xl px-4 pt-2 pb-3">
		{#if settings}
			<form class="flex flex-wrap items-end gap-x-4 gap-y-3 border-b border-white/15 pt-1 pb-4" onsubmit={saveTargets}>
				{#each phases as phase (phase)}
					<label class="text-sm">
						{PHASES[phase]} (minutes)
						<input class="mt-1 block h-11 w-32 rounded-md border border-[#8f8f88] bg-transparent px-3 text-base" type="number" inputmode="numeric" min="1" max="600" required bind:value={targets[phase]} />
					</label>
				{/each}
				<button class="h-11 rounded-md bg-white px-5 font-semibold text-[#1f1f1d] hover:bg-[#e0e0db]">Save durations</button>
			</form>
		{/if}
		<div class="flex items-center gap-1 pt-1">
			{#each phases as phase (phase)}
				<button
					type="button"
					class="h-10 rounded-md px-3 text-sm font-semibold text-[#d0d0ca] hover:bg-white/10 aria-pressed:bg-white/20 aria-pressed:text-white"
					aria-pressed={timer.phase === phase}
					onclick={() => set(phase, running)}
				>
					{PHASES[phase]}
				</button>
			{/each}
			<button type="button" class="ml-auto grid size-10 place-items-center rounded-md hover:bg-white/10" aria-label="Set durations" title="Set durations" aria-expanded={settings} onclick={() => (settings = !settings)}>
				<Settings class="size-5" aria-hidden="true" />
			</button>
		</div>
		<div class="flex items-center justify-between gap-4">
			<div class="min-w-0">
				<p class="text-4xl font-bold tabular-nums" role="timer">{clock}</p>
				<p class={['text-sm', over ? 'font-semibold text-[#ff8a57]' : 'text-[#b4b4ae]']} role={over ? 'status' : undefined}>{message}</p>
			</div>
			<div class="flex gap-5">
				{#if running}
					{@render round('Pause', Pause, pause, true)}
				{:else}
					{@render round(used ? 'Resume' : 'Start', Play, start, true)}
				{/if}
				{#if used}{@render round('Finish', Square, finish, false)}{/if}
			</div>
		</div>
	</div>
</section>
