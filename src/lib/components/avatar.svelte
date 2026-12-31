<script lang="ts">
	let { name, class: className }: { name: string; class?: string } = $props();
</script>

<span class={['grid shrink-0 place-items-center rounded-full bg-foreground font-bold text-background uppercase', className]} aria-hidden="true">{name.slice(0, 1)}</span>
