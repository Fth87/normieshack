<script lang="ts">
	import { page } from '$app/state';
	import Avatar from './avatar.svelte';

	const tabs = [
		{ href: '/profile', label: 'Progress' },
		{ href: '/activities', label: 'Activities' }
	];
</script>

<div class="-mx-4 flex items-center gap-4 bg-background px-4 pt-5 pb-2 sm:mx-0 sm:bg-transparent sm:px-0 sm:pt-0">
	<Avatar name={page.data.name} class="size-14 text-xl" />
	<p class="min-w-0 truncate text-2xl font-bold">{page.data.name}</p>
</div>
<nav class="-mx-4 mb-3 grid grid-cols-2 border-b bg-background sm:mx-0 sm:mb-5 sm:flex sm:gap-8 sm:bg-transparent" aria-label="Profile">
	{#each tabs as { href, label } (href)}
		<a {href} aria-current={page.url.pathname === href ? 'page' : undefined} class="border-b-3 border-transparent py-3 text-center font-semibold text-muted-foreground hover:text-foreground aria-[current]:border-primary aria-[current]:text-foreground">{label}</a>
	{/each}
</nav>
