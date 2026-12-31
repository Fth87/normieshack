<script lang="ts">
	import { page } from '$app/state';

	let { name, class: className }: { name: string; class?: string } = $props();
	// A photo that fails to load is replaced by the first letter of the name.
	let broken = $state(false);
</script>

<span class={['grid shrink-0 place-items-center overflow-hidden rounded-full bg-foreground font-bold text-background uppercase', className]} aria-hidden="true">
	{#if page.data.photo && !broken}
		<img src={page.data.photo} alt="" class="size-full object-cover" referrerpolicy="no-referrer" onerror={() => (broken = true)} />
	{:else}{name.slice(0, 1)}{/if}
</span>
