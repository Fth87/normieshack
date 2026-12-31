<script lang="ts">
	import fall from '#lib/assets/fall.svg';
	import { page } from '$app/state';
</script>

<svelte:head><title>This page couldn't be opened</title></svelte:head>

<main class="mx-auto max-w-xl px-4 py-16">
	<img src={fall} alt="" width="976" height="776" class="mb-8 h-48 w-auto" />
	<h1 class="text-2xl font-bold">
		{page.status === 404 ? 'Page not found' : "This page couldn't be opened"}
	</h1>
	<p class="mt-2">{page.error?.message}</p>
	<p class="mt-6 flex gap-6">
		{#if page.status !== 404}<a class="link" href={page.url.href} data-sveltekit-reload>Try again</a>{/if}
		<a class="link" href="/" data-sveltekit-reload>Go to today's problem</a>
	</p>
</main>
