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

<svelte:head><title>{data.note?.title || 'New note'}</title></svelte:head>

<div class="panel sm:mx-auto max-w-2xl sm:px-12">
	{#key data.note?.id}
		<Editor
			note={data.note}
			label="Note content"
			placeholder="Start writing…"
			oncreate={(id) => {
				createdId = id;
				// Change the address without reloading the editor.
				if (page.url.pathname === '/notes/new') goto(`/notes/${id}`, { shallow: true, replace: true });
			}}
		/>
	{/key}
	{#if id}
		<form
			class="mt-16 border-t pt-4"
			method="POST"
			action="/notes/{id}?/delete"
			{@attach enhance(({ cancel }) => {
				if (!confirm('Delete this note? This cannot be undone.')) cancel();
			})}
		>
			<input type="hidden" name="id" value={id} />
			<button class="py-1 text-sm text-destructive underline underline-offset-4">Delete note</button>
		</form>
	{/if}
</div>
