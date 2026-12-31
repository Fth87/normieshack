<script lang="ts">
	import jatuh from '#lib/assets/jatuh.svg';
	import { page } from '$app/state';
</script>

<svelte:head><title>Halaman tidak bisa dibuka</title></svelte:head>

<main class="mx-auto max-w-xl px-4 py-16">
	<img src={jatuh} alt="" width="976" height="776" class="mb-8 h-48 w-auto" />
	<h1 class="text-2xl font-bold">
		{page.status === 404 ? 'Halaman tidak ditemukan' : 'Halaman tidak bisa dibuka'}
	</h1>
	<p class="mt-2">{page.error?.message}</p>
	<p class="mt-6 flex gap-6">
		{#if page.status !== 404}<a class="link" href={page.url.href} data-sveltekit-reload>Coba lagi</a>{/if}
		<a class="link" href="/" data-sveltekit-reload>Buka soal hari ini</a>
	</p>
</main>
