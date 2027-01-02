<script lang="ts">
	import { page } from '$app/state';
	import logo from '#lib/assets/favicon.svg';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const action = (name: string) => `?/${name}&authorization_id=${encodeURIComponent(page.url.searchParams.get('authorization_id') ?? '')}`;
</script>

<svelte:head><title>Connect {data.app} to normieshack</title></svelte:head>

<main class="mx-auto grid min-h-dvh max-w-lg items-center px-4">
	<div class="panel py-8 sm:py-10">
		<p class="flex items-center gap-2 text-lg font-bold"><img src={logo} alt="" class="size-8" />normieshack</p>
		<h1 class="mt-6 text-2xl font-bold break-words">Connect {data.app}?</h1>
		<p class="mt-2 break-words text-muted-foreground">It will use the account {data.email}.</p>
		<p class="mt-5 font-semibold">It can</p>
		<ul class="mt-1 list-disc space-y-1 pl-5">
			<li>read your practice, notes, and solutions</li>
			<li>log practice and add or change notes and problems</li>
		</ul>
		<p class="mt-3">It cannot delete them.</p>
		<p class="mt-5 border-t pt-4 text-sm break-words text-muted-foreground">
			You will return to <strong class="text-foreground">{data.returnsTo}</strong>. Apps choose their own name, so allow this only if you just started connecting from there.
		</p>
		<div class="mt-6 grid grid-cols-2 gap-3">
			<form method="POST" action={action('deny')}><Button type="submit" variant="outline" class="w-full">Cancel</Button></form>
			<form method="POST" action={action('allow')}><Button type="submit" class="w-full">Allow</Button></form>
		</div>
	</div>
</main>
