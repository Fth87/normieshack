<script lang="ts">
	import { onMount } from 'svelte';
	import logo from '#lib/assets/favicon.svg';
	import { Button } from '#lib/components/ui/button/index.js';
	import { formatMinutes, plural } from '#lib/plan.js';
	import { drawShareCard } from '#lib/share-card.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let image = $state<{ url: string; file: File }>();
	let message = $state('');
	// Phones open the share sheet, where Instagram and WhatsApp are. Most desktops can only save the file.
	const canShare = $derived(!!image && !!navigator.canShare?.({ files: [image.file] }));
	const alt = $derived(
		`Card for ${data.title}${data.minutes ? `, ${formatMinutes(data.minutes)}` : ''}. Daily streak ${plural(data.streak.daily.current, 'day')}, weekly streak ${plural(data.streak.weekly.current, 'week')}.`
	);

	onMount(() => {
		let url = '';
		const canvas = document.createElement('canvas');
		drawShareCard(canvas, data, logo)
			.then(() => new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png')))
			.then((blob) => {
				if (!blob) throw new Error('The browser returned no image');
				url = URL.createObjectURL(blob);
				image = { url, file: new File([blob], `normieshack-${data.day}.png`, { type: 'image/png' }) };
			})
			.catch((error) => {
				console.error(error);
				message = "The image couldn't be made. Reload the page to try again.";
			});
		return () => URL.revokeObjectURL(url);
	});

	async function share() {
		message = '';
		try {
			await navigator.share({ files: [image!.file] });
		} catch (error) {
			if ((error as Error).name !== 'AbortError') message = "Sharing didn't work. Save the image instead.";
		}
	}
</script>

<svelte:head><title>Share activity</title></svelte:head>

<div class="panel max-w-xl text-center sm:mx-auto">
	<h1 class="text-2xl font-bold">{data.saved ? 'Activity saved' : 'Share activity'}</h1>
	<p class="mt-1 text-muted-foreground">This image fits an Instagram or WhatsApp Story.</p>
	<div class="mx-auto mt-5 aspect-[9/16] w-64 overflow-hidden rounded-lg bg-secondary">
		{#if image}<img src={image.url} {alt} width="1080" height="1920" class="size-full" />{/if}
	</div>
	{#if message}<p class="mt-4 text-sm text-destructive" role="alert">{message}</p>{/if}
	<div class="mx-auto mt-5 grid max-w-64 gap-3">
		{#if canShare}<Button class="h-12" onclick={share}>Share</Button>{/if}
		<Button class="h-12 text-base" variant={canShare ? 'outline' : 'default'} href={image?.url} download={image?.file.name} disabled={!image}>Save image</Button>
		<a class="link py-2" href="/">Go to Home</a>
	</div>
</div>
