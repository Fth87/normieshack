<script lang="ts">
	import read from '#lib/assets/read.svg';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const sections = $derived([
		{ title: 'Writing', notes: data.notes.filter((n) => !n.problem_id) },
		{ title: 'Problem solutions', notes: data.notes.filter((n) => n.problem_id) }
	]);
	const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta' });
</script>

<svelte:head><title>Notes</title></svelte:head>

<div class="panel sm:mx-auto max-w-2xl">
	<div class="flex items-center justify-between gap-4">
		<h1 class="text-2xl font-bold">Notes</h1>
		<Button class="h-10 px-4" href="/notes/new">Write a note</Button>
	</div>

	{#if !data.notes.length}
		<div class="py-8 text-center">
			<img src={read} alt="" width="896" height="712" class="mx-auto h-48 w-auto" />
			<p class="mx-auto mt-6 max-w-sm">No notes yet. What you write while learning and the solutions from your problem pages are collected here.</p>
		</div>
	{/if}
	{#each sections as section (section.title)}
		{#if section.notes.length}
			<section class="mt-10">
				<h2 class="font-semibold">{section.title}</h2>
				<ul class="mt-2 divide-y border-t">
					{#each section.notes as note (note.id)}
						<li>
							<a class="group grid grid-cols-[1fr_auto] gap-x-6 py-4" href={note.problem_id ? `/problems/${note.problem_id}` : `/notes/${note.id}`}>
								<span class="text-lg leading-snug font-semibold group-hover:text-link">{note.title || 'Untitled'}</span>
								<span class="text-sm leading-6 text-muted-foreground">{date.format(new Date(note.updated_at))}</span>
								{#if note.excerpt}<span class="mt-1 line-clamp-2 text-muted-foreground">{note.excerpt}</span>{/if}
							</a>
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	{/each}
</div>
