<script lang="ts">
	import { page } from '$app/state';

	const tabs = [
		{ href: '/progres', label: 'Progres' },
		{ href: '/aktivitas', label: 'Aktivitas' }
	];
</script>

<nav class="-mx-4 mb-3 grid grid-cols-2 border-b bg-background sm:mx-0 sm:mb-5 sm:flex sm:gap-8 sm:bg-transparent" aria-label="Kamu">
	{#each tabs as { href, label } (href)}
		<a {href} aria-current={page.url.pathname === href ? 'page' : undefined} class="border-b-3 border-transparent py-3 text-center font-semibold text-muted-foreground hover:text-foreground aria-[current]:border-primary aria-[current]:text-foreground">{label}</a>
	{/each}
</nav>
