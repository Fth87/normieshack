<script lang="ts">
	import coffee from '#lib/assets/coffee.svg';
	import ActivityCard from '#lib/components/activity-card.svelte';
	import YouTabs from '#lib/components/you-tabs.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>Activities</title></svelte:head>

<YouTabs />
<h1 class="sr-only">Activities</h1>
<div class="mx-auto grid max-w-2xl gap-3 sm:gap-5">
	{#each data.feed as item (item.day + item.id)}
		<ActivityCard {item} name={data.name} now={data.now} />
	{:else}
		<div class="panel text-center">
			<img src={coffee} alt="" width="925" height="716" class="mx-auto h-40 w-auto" />
			<p class="mt-4">No activities yet. <a class="link" href="/record">Record your first practice</a></p>
		</div>
	{/each}
	<nav class="flex justify-between" aria-label="Pages">
		{#if data.page > 1}<a class="link py-2" href="/activities?page={data.page - 1}">Newer</a>{/if}
		{#if data.more}<a class="link ml-auto py-2" href="/activities?page={data.page + 1}">Older</a>{/if}
	</nav>
</div>
