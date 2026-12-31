<script lang="ts">
	import kopi from '#lib/assets/kopi.svg';
	import ActivityCard from '#lib/components/activity-card.svelte';
	import YouTabs from '#lib/components/you-tabs.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>Aktivitas</title></svelte:head>

<YouTabs />
<h1 class="sr-only">Aktivitas</h1>
<div class="mx-auto grid max-w-2xl gap-3 sm:gap-5">
	{#each data.feed as item (item.day + item.id)}
		<ActivityCard {item} name={data.name} now={data.now} />
	{:else}
		<div class="panel text-center">
			<img src={kopi} alt="" width="925" height="716" class="mx-auto h-40 w-auto" />
			<p class="mt-4">Belum ada aktivitas. <a class="link" href="/rekam">Rekam latihan pertama</a></p>
		</div>
	{/each}
	<nav class="flex justify-between" aria-label="Halaman">
		{#if data.page > 1}<a class="link py-2" href="/aktivitas?hal={data.page - 1}">Lebih baru</a>{/if}
		{#if data.more}<a class="link ml-auto py-2" href="/aktivitas?hal={data.page + 1}">Lebih lama</a>{/if}
	</nav>
</div>
