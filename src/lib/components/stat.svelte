<script lang="ts">
	let { label, value, large = false }: { label: string; value: string | number; large?: boolean } = $props();
</script>

<div>
	<dt class="text-xs text-muted-foreground">{label}</dt>
	<dd class={['font-semibold', large ? 'text-2xl' : 'text-lg leading-snug']}>{value}</dd>
</div>
