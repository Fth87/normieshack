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

<svelte:head><title>Daftar soal</title></svelte:head>

<div class="panel sm:mx-auto max-w-4xl">
<div class="flex items-center justify-between gap-4">
	<h1 class="text-2xl font-bold">Soal</h1>
	<Button class="h-10 px-4" href="/soal/baru">Tambah soal</Button>
</div>

<nav class="-mx-4 mt-5 flex gap-1 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6" aria-label="Jenis soal">
	{#each data.tabs as tab (tab.key)}
		<a
			class="group flex w-24 shrink-0 flex-col items-center gap-1.5 text-center text-sm aria-[current]:font-semibold aria-[current]:text-link"
			href="/soal?jenis={tab.key}"
			aria-current={!data.q && tab.key === data.tab ? 'page' : undefined}
		>
			<span class="grid size-13 place-items-center rounded-full bg-secondary group-aria-[current]:bg-primary/15">
				{#if tab.key === 'sendiri'}<UserPen class="size-6" aria-hidden="true" />{:else}<TrackIcon track={tab.key as Track} class="size-6" />{/if}
			</span>
			<span>{tab.label}<span class="block text-xs font-normal text-muted-foreground tabular-nums">{tab.done}/{tab.total}</span></span>
		</a>
	{/each}
</nav>

<form class="mt-5 flex flex-wrap gap-3" role="search">
	<input type="hidden" name="jenis" value={data.tab} />
	<Input class="h-10 w-full sm:w-72" type="search" name="q" value={data.q} placeholder="Cari judul atau nomor" aria-label="Cari judul atau nomor di semua jenis" />
	<NativeSelect class="[&_select]:h-10" name="status" value={data.status} aria-label="Status" onchange={(event) => event.currentTarget.form?.requestSubmit()}>
		<NativeSelectOption value="">Semua status</NativeSelectOption>
		<NativeSelectOption value="belum">Belum dikerjakan</NativeSelectOption>
		<NativeSelectOption value="berjalan">Belum selesai</NativeSelectOption>
		<NativeSelectOption value="selesai">Selesai</NativeSelectOption>
		<NativeSelectOption value="ulang">Belum bisa sendiri</NativeSelectOption>
	</NativeSelect>
	<Button type="submit" variant="outline" class="h-10 px-4">Cari</Button>
</form>

{#if data.rows.length}
	<ul class="mt-5 divide-y border-t">
		{#each data.rows as row (row.id)}
			<li>
				<a class="grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-3 hover:text-link sm:grid-cols-[1fr_9rem_5rem]" href="/soal/{row.id}">
					<span>
						<span class="font-medium">{row.title}</span>
						{#if data.q || data.tab === 'sendiri'}
							<span class="ml-1 text-sm text-muted-foreground">{TRACKS[row.track]}</span>
						{:else if row.topic && (row.track !== 'algoritma' || row.outcome)}
							<!-- Topik algoritma baru terlihat setelah selesai, supaya kamu berlatih memilih cara. -->
							<span class="ml-1 text-sm text-muted-foreground">{row.topic}</span>
						{/if}
					</span>
					<span class="col-start-1 row-start-2 text-sm text-link sm:col-start-2 sm:row-start-1">{row.outcome ? OUTCOMES[row.outcome as Outcome] : row.started ? 'Belum selesai' : ''}</span>
					<span class="text-right text-sm text-muted-foreground">{LEVELS[row.level]}</span>
				</a>
			</li>
		{/each}
	</ul>
{:else if data.q || data.status}
	<p class="mt-8">Tidak ada soal yang cocok. <a class="link" href="/soal?jenis={data.tab}">Hapus saringan</a></p>
{:else}
	<p class="mt-8 max-w-prose">Belum ada soal buatanmu. Soal yang kamu tambahkan muncul lebih dulu di hari jenisnya. <a class="link" href="/soal/baru">Tambah soal pertama</a></p>
{/if}
</div>
