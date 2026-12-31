<script lang="ts">
	import { enhance } from '$app/forms';
	import ProblemForm from '#lib/components/problem-form.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Edit problem</title></svelte:head>

<div class="panel sm:mx-auto max-w-xl">
	<h1 class="text-2xl font-bold">Edit problem</h1>
	<ProblemForm values={form?.values ?? data.problem} errors={form?.errors} message={form?.message} action="?/save" cancel="/problems/{data.problem.id}" />
	<form
		class="mt-12 border-t pt-6"
		method="POST"
		action="?/delete"
		{@attach enhance(({ cancel }) => {
			if (!confirm('Delete this problem and its result? The solution you wrote stays in Notes.')) cancel();
		})}
	>
		<Button type="submit" variant="destructive" class="h-10 px-4">Delete problem</Button>
	</form>
</div>
