<script lang="ts">
	import { page } from '$app/state';
	import ChartLine from 'phosphor-svelte/lib/ChartLineUpIcon';
	import CircleDot from 'phosphor-svelte/lib/RecordIcon';
	import House from 'phosphor-svelte/lib/HouseIcon';
	import ListChecks from 'phosphor-svelte/lib/ListChecksIcon';
	import NotebookPen from 'phosphor-svelte/lib/NotebookIcon';
	import logo from '#lib/assets/favicon.svg';
	import Avatar from '#lib/components/avatar.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const tabs = [
		{ href: '/', label: 'Beranda', icon: House, match: ['/'] },
		{ href: '/soal', label: 'Soal', icon: ListChecks, match: ['/soal'] },
		{ href: '/rekam', label: 'Rekam', icon: CircleDot, match: ['/rekam'] },
		{ href: '/catatan', label: 'Catatan', icon: NotebookPen, match: ['/catatan'] },
		{ href: '/progres', label: 'Kamu', icon: ChartLine, match: ['/progres', '/aktivitas'] }
	];
	const path = $derived(page.url.pathname);
	const here = (match: string[]) => match.some((m) => path === m || (m !== '/' && path.startsWith(`${m}/`)));
	// Halaman soal punya bilah rekam sendiri di bawah.
	const recording = $derived(page.route.id === '/(app)/soal/[id]');
</script>

<a class="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-background focus:p-3" href="#isi">Lewati navigasi</a>
<header class="border-b bg-background">
	<div class="mx-auto flex h-14 max-w-6xl items-center gap-8 px-4">
		<a class="flex items-center gap-2 text-lg font-bold" href="/"><img src={logo} alt="" class="size-7" />mycode</a>
		<nav class="hidden h-full gap-6 md:flex" aria-label="Utama">
			{#each tabs.filter((t) => t.href !== '/rekam') as { href, label, match } (href)}
				<a {href} aria-current={here(match) ? 'page' : undefined} class="flex items-center border-b-3 border-transparent pt-0.5 hover:text-link aria-[current]:border-primary aria-[current]:font-semibold">{label}</a>
			{/each}
		</nav>
		<div class="ml-auto flex items-center gap-4">
			<a class="hidden h-9 items-center rounded-md border border-link px-4 font-semibold text-link hover:bg-muted md:flex" href="/rekam">Rekam latihan</a>
			<form method="POST" action="/masuk?/keluar"><button class="py-2 text-sm text-muted-foreground hover:text-foreground">Keluar</button></form>
			<Avatar name={data.name} class="hidden size-8 text-sm sm:grid" />
		</div>
	</div>
</header>

<main id="isi" class={['mx-auto max-w-6xl px-4 sm:py-6', recording ? 'pb-44 sm:pb-44' : 'pb-24 md:pb-10']}>
	{@render children()}
</main>

{#if !recording}
	<nav class="fixed inset-x-0 bottom-0 z-20 border-t bg-background md:hidden" aria-label="Utama">
		<ul class="grid grid-cols-5">
			{#each tabs as { href, label, icon: Icon, match } (href)}
				<li>
					<a {href} aria-current={here(match) ? 'page' : undefined} class="flex flex-col items-center gap-0.5 pt-2 pb-2.5 text-xs font-medium text-muted-foreground aria-[current]:font-bold aria-[current]:text-link">
						<Icon weight={here(match) || href === '/rekam' ? 'fill' : 'regular'} class={href === '/rekam' ? 'size-7 text-primary' : 'my-0.5 size-6'} aria-hidden="true" />{label}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}
