<script lang="ts">
	import google from '#lib/assets/google.png';
	import lari from '#lib/assets/lari.svg';
	import logo from '#lib/assets/favicon.svg';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Masuk ke normieshack</title></svelte:head>

<main class="mx-auto grid max-w-5xl items-center gap-x-16 px-4 md:min-h-dvh md:grid-cols-[1fr_26rem]">
	<img src={lari} alt="" width="964" height="629" class="mx-auto h-40 w-auto py-4 md:h-auto md:w-full" />
	<div class="panel py-8 sm:py-10">
		<p class="flex items-center gap-2 text-lg font-bold"><img src={logo} alt="" class="size-8" />normieshack</p>
		<h1 class="mt-6 text-2xl font-bold">Masuk</h1>
		{#if data.failed || form?.failed}
			<p class="mt-4 text-destructive" role="alert">Kamu belum masuk. Login Google dibatalkan atau gagal, jadi coba sekali lagi.</p>
		{/if}
		<form class="mt-6" method="POST" action="?/google">
			<!-- Warna tombol dan logo mengikuti panduan merek Sign in with Google. -->
			<button class="flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-[light-dark(#747775,#8e918f)] bg-[light-dark(#fff,#131314)] font-semibold text-[light-dark(#1f1f1f,#e3e3e3)] hover:bg-[light-dark(#f2f2f2,#2b2b2d)]">
				<img src={google} alt="" class="size-5" />Masuk dengan Google
			</button>
		</form>
		<p class="mt-4 text-sm text-muted-foreground">Akun dibuat otomatis saat kamu masuk pertama kali.</p>
	</div>
</main>
