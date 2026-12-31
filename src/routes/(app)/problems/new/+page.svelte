<script lang="ts">
	import ProblemForm from '#lib/components/problem-form.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<svelte:head><title>Add problem</title></svelte:head>

<div class="panel sm:mx-auto max-w-xl">
	<h1 class="text-2xl font-bold">Add problem</h1>
	<ProblemForm values={form?.values} errors={form?.errors} message={form?.message} cancel="/problems" />
</div>
