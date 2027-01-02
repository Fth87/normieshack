<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { formatDay } from '#lib/plan.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let copied = $state('');
	const command = $derived(`claude mcp add --transport http normieshack ${data.address}`);

	async function copy(text: string) {
		await navigator.clipboard.writeText(text);
		copied = text;
	}
</script>

<svelte:head><title>Connect an AI app</title></svelte:head>

{#snippet copyable(label: string, text: string)}
	<div class="mt-2 flex items-center gap-3 rounded-md border px-3 py-2">
		<code class="min-w-0 flex-1 text-sm break-all">{text}</code>
		<Button variant="outline" size="sm" onclick={() => copy(text)} aria-label="Copy {label}">{copied === text ? 'Copied' : 'Copy'}</Button>
	</div>
{/snippet}

<div class="panel max-w-2xl sm:mx-auto">
	<h1 class="text-2xl font-bold">Connect an AI app</h1>
	<p class="mt-2">Ask Claude or another app that supports MCP about today's problem, log practice, and read or write notes.</p>

	<h2 class="mt-6 font-bold">Claude on the web, desktop, or phone</h2>
	<p class="mt-1">Open <a class="text-link underline" href="https://claude.ai/customize/connectors">Connectors in Claude</a>, choose Add, then Add custom connector, and paste this address.</p>
	{@render copyable('address', data.address)}

	<h2 class="mt-6 font-bold">Claude Code</h2>
	<p class="mt-1">Run this command, then type <code>/mcp</code> in Claude Code to log in.</p>
	{@render copyable('command', command)}

	<h2 class="mt-8 border-t pt-6 font-bold">Connected apps</h2>
	{#if form?.message}<p class="mt-2" role="status">{form.message}</p>{/if}
	{#if !data.apps}
		<p class="mt-2 text-destructive" role="alert">Connected apps could not be loaded. Reload the page to try again.</p>
	{:else}
		{#each data.apps as app (app.id)}
			<form class="flex items-center gap-4 border-b py-3 last:border-0" method="POST" action="?/disconnect">
				<input type="hidden" name="id" value={app.id} />
				<p class="min-w-0 flex-1 break-words"><span class="font-semibold">{app.name}</span><br /><span class="text-sm text-muted-foreground">Since {formatDay(app.since)}</span></p>
				<Button type="submit" variant="outline" size="sm" aria-label="Disconnect {app.name}">Disconnect</Button>
			</form>
		{:else}
			<p class="mt-2 text-muted-foreground">No apps are connected.</p>
		{/each}
		{#if data.apps.length}<p class="mt-2 text-sm text-muted-foreground">After you disconnect, an app can keep access for up to an hour.</p>{/if}
	{/if}
</div>
