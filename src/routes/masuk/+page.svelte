<script lang="ts">
	import { enhance } from '$app/forms';
	import lari from '#lib/assets/lari.svg';
	import logo from '#lib/assets/favicon.svg';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let busy = $state(false);
</script>

<svelte:head><title>Masuk ke mycode</title></svelte:head>

<main class="mx-auto grid max-w-5xl items-center gap-x-16 px-4 md:min-h-dvh md:grid-cols-[1fr_26rem]">
<img src={lari} alt="" width="964" height="629" class="mx-auto h-40 w-auto py-4 md:h-auto md:w-full" />
<div class="panel sm:py-10">
	<p class="flex items-center gap-2 text-lg font-bold"><img src={logo} alt="" class="size-8" />mycode</p>
	<h1 class="mt-6 text-2xl font-bold">Masuk</h1>
	{#if form?.sent}
		<p class="mt-4" role="status">Akun dibuat. Buka tautan konfirmasi yang dikirim ke {form.email}, lalu masuk di sini.</p>
	{:else if data.confirm}
		<p class="mt-4" role="status">Emailmu sudah diproses. Masuk dengan kata sandimu.</p>
	{/if}
	<form
		class="mt-8 space-y-5"
		method="POST"
		action="?/masuk"
		{@attach enhance(() => {
			busy = true;
			return async ({ update }) => {
				await update({ reset: false });
				busy = false;
			};
		})}
	>
		<div class="space-y-1.5">
			<Label for="email">Email</Label>
			<Input class="h-10" id="email" name="email" type="email" autocomplete="email" required value={form?.email ?? ''} />
		</div>
		<div class="space-y-1.5">
			<Label for="password">Kata sandi</Label>
			<Input class="h-10" id="password" name="password" type="password" autocomplete="current-password" required minlength={8} aria-describedby="pw" />
			<p id="pw" class="text-sm text-muted-foreground">Minimal 8 huruf.</p>
		</div>
		{#if form?.message}<p class="text-sm text-destructive" role="alert">{form.message}</p>{/if}
		<div class="flex gap-3">
			<Button type="submit" class="h-12 flex-1" disabled={busy}>Masuk</Button>
			<Button type="submit" variant="outline" class="h-12 flex-1 text-base font-semibold" formaction="?/daftar" disabled={busy}>Buat akun</Button>
		</div>
	</form>
</div>
</main>
