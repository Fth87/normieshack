<script lang="ts">
	import Database from 'phosphor-svelte/lib/DatabaseIcon';
	import FileSearch from 'phosphor-svelte/lib/FileMagnifyingGlassIcon';
	import MessagesSquare from 'phosphor-svelte/lib/ChatsCircleIcon';
	import Sigma from 'phosphor-svelte/lib/SigmaIcon';
	import Workflow from 'phosphor-svelte/lib/TreeStructureIcon';
	import type { IconWeight } from 'phosphor-svelte';
	import type { Track } from '#lib/catalog/index.js';

	let { track, weight = 'regular', class: className }: { track: Track; weight?: IconWeight; class?: string } = $props();
	const icons = { algoritma: Workflow, sql: Database, ml: Sigma, rag: FileSearch, teori: MessagesSquare };
	const Icon = $derived(icons[track]);
</script>

<!-- Sigma versi fill berupa kotak, jadi pakai bold. -->
<Icon weight={track === 'ml' && weight === 'fill' ? 'bold' : weight} class={className} aria-hidden="true" />
