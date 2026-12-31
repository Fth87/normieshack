<script lang="ts">
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Editor from '#lib/components/editor.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let createdId = $state<string>();
	const id = $derived(data.note?.id ?? createdId);
</script>

<svelte:head><title>{data.note?.title || 'Catatan baru'}</title></svelte:head>

<div class="panel sm:mx-auto max-w-2xl sm:px-12">
	{#key data.note?.id}
		<Editor
			note={data.note}
			label="Isi catatan"
			placeholder="Mulai menulis…"
			oncreate={(id) => {
				createdId = id;
				// Alamat berganti tanpa memuat ulang editor.
				if (page.url.pathname === '/catatan/baru') goto(`/catatan/${id}`, { shallow: true, replace: true });
			}}
		/>
	{/key}
	{#if id}
		<form
			class="mt-16 border-t pt-4"
			method="POST"
			action="/catatan/{id}?/hapus"
			{@attach enhance(({ cancel }) => {
				if (!confirm('Hapus catatan ini? Tidak bisa dikembalikan.')) cancel();
			})}
		>
			<input type="hidden" name="id" value={id} />
			<button class="py-1 text-sm text-destructive underline underline-offset-4">Hapus catatan</button>
		</form>
	{/if}
</div>
