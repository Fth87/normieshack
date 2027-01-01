<script lang="ts">
	import { enhance } from '$app/forms';
	import { LEVELS, TOPICS, TRACKS, type Track } from '#lib/catalog/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { NativeSelect, NativeSelectOption } from '#lib/components/ui/native-select/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';

	type Props = {
		values?: { title?: string; track?: string; level?: string; topic?: string; url?: string; prompt?: string };
		errors?: { title?: string; url?: string; prompt?: string };
		message?: string;
		action?: string;
		cancel: string;
	};
	let { values = {}, errors = {}, message, action, cancel }: Props = $props();
	let busy = $state(false);
	let track = $derived((values.track ?? 'algorithms') as Track);
</script>

{#snippet problem(id: string, text?: string)}
	{#if text}<p {id} class="text-sm text-destructive">{text}</p>{/if}
{/snippet}

<form
	class="mt-8 space-y-6"
	method="POST"
	{action}
	{@attach enhance(() => {
		busy = true;
		return async ({ update }) => {
			await update({ reset: false });
			busy = false;
		};
	})}
>
	<div class="space-y-1.5">
		<Label for="title">Title</Label>
		<Input class="h-10" id="title" name="title" required maxlength={200} value={values.title ?? ''} aria-invalid={!!errors.title} aria-describedby="title-error" />
		{@render problem('title-error', errors.title)}
	</div>
	<div class="grid gap-6 sm:grid-cols-2">
		<div class="space-y-1.5">
			<Label for="track">Track</Label>
			<NativeSelect class="w-full [&_select]:h-10" id="track" name="track" bind:value={track}>
				{#each Object.entries(TRACKS) as [value, label] (value)}<NativeSelectOption {value}>{label}</NativeSelectOption>{/each}
			</NativeSelect>
		</div>
		<div class="space-y-1.5">
			<Label for="level">Level</Label>
			<NativeSelect class="w-full [&_select]:h-10" id="level" name="level" value={values.level ?? 'M'}>
				{#each Object.entries(LEVELS) as [value, label] (value)}<NativeSelectOption {value}>{label}</NativeSelectOption>{/each}
			</NativeSelect>
		</div>
	</div>
	<div class="space-y-1.5">
		<Label for="topic">Topic (optional)</Label>
		<NativeSelect class="w-full [&_select]:h-10" id="topic" name="topic" value={values.topic ?? ''}>
			<NativeSelectOption value="">No topic</NativeSelectOption>
			{#each TOPICS[track] as topic (topic)}<NativeSelectOption value={topic}>{topic}</NativeSelectOption>{/each}
		</NativeSelect>
	</div>
	<div class="space-y-1.5">
		<Label for="url">Problem link (optional)</Label>
		<Input class="h-10" id="url" name="url" type="url" placeholder="https://" value={values.url ?? ''} aria-invalid={!!errors.url} aria-describedby="url-error" />
		{@render problem('url-error', errors.url)}
	</div>
	<div class="space-y-1.5">
		<Label for="prompt">Description (optional)</Label>
		<Textarea class="min-h-40" id="prompt" name="prompt" maxlength={20000} value={values.prompt ?? ''} aria-invalid={!!errors.prompt} aria-describedby="prompt-error" />
		{@render problem('prompt-error', errors.prompt)}
	</div>
	{#if message}<p class="text-sm text-destructive" role="alert">{message}</p>{/if}
	<div class="flex items-center gap-6">
		<Button type="submit" class="h-10 px-4" disabled={busy}>Save problem</Button>
		<a class="link" href={cancel}>Cancel</a>
	</div>
</form>
