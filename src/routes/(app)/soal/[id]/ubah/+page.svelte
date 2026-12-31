<script lang="ts">
	import { enhance } from '$app/forms';
	import ProblemForm from '#lib/components/problem-form.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Ubah soal</title></svelte:head>

<div class="panel sm:mx-auto max-w-xl">
	<h1 class="text-2xl font-bold">Ubah soal</h1>
	<ProblemForm values={form?.values ?? data.problem} errors={form?.errors} message={form?.message} action="?/simpan" cancel="/soal/{data.problem.id}" />
	<form
		class="mt-12 border-t pt-6"
		method="POST"
		action="?/hapus"
		{@attach enhance(({ cancel }) => {
			if (!confirm('Hapus soal ini beserta hasil latihannya? Solusi yang kamu tulis tetap ada di Catatan.')) cancel();
		})}
	>
		<Button type="submit" variant="destructive" class="h-10 px-4">Hapus soal</Button>
	</form>
</div>
