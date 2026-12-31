<script lang="ts">
	import { beforeNavigate, goto } from '$app/navigation';
	import { Editor, type JSONContent } from '@tiptap/core';
	import { BubbleMenu } from '@tiptap/extension-bubble-menu';
	import { CodeBlockLowlight } from '@tiptap/extension-code-block-lowlight';
	import { Placeholder } from '@tiptap/extension-placeholder';
	import { StarterKit } from '@tiptap/starter-kit';
	import Bold from 'phosphor-svelte/lib/TextBIcon';
	import Code from 'phosphor-svelte/lib/CodeIcon';
	import Heading2 from 'phosphor-svelte/lib/TextHTwoIcon';
	import Heading3 from 'phosphor-svelte/lib/TextHThreeIcon';
	import Italic from 'phosphor-svelte/lib/TextItalicIcon';
	import Link from 'phosphor-svelte/lib/LinkIcon';
	import List from 'phosphor-svelte/lib/ListIcon';
	import ListOrdered from 'phosphor-svelte/lib/ListNumbersIcon';
	import Quote from 'phosphor-svelte/lib/QuotesIcon';
	import SquareCode from 'phosphor-svelte/lib/CodeBlockIcon';
	import { common, createLowlight } from 'lowlight';
	import { onMount, untrack } from 'svelte';

	type Note = { id: string; title: string; content: unknown; updated_at: string };
	type Props = {
		note?: Note;
		/** Terisi berarti catatan ini adalah solusi soal itu, dan judulnya tetap. */
		problem?: { id: string; title: string };
		placeholder: string;
		label: string;
		oncreate?: (id: string) => void;
		onsaved?: () => void;
	};
	let { note, problem, placeholder, label, oncreate, onsaved }: Props = $props();

	// Editor memegang isinya sendiri setelah dibuka. Halaman memakai {#key} untuk berganti catatan.
	const initial = untrack(() => note);
	let id = initial?.id;
	let updatedAt = initial?.updated_at;
	let title = $state(untrack(() => problem?.title) ?? initial?.title ?? '');

	let body: HTMLElement;
	let bubble: HTMLElement;
	let editor = $state.raw<Editor>();
	let version = $state(0);
	let linking = $state(false);
	let href = $state('');

	let status = $state<'idle' | 'dirty' | 'saving' | 'saved' | 'error' | 'conflict'>(initial ? 'saved' : 'idle');
	const messages = {
		idle: '',
		dirty: 'Belum tersimpan',
		saving: 'Menyimpan…',
		saved: 'Tersimpan',
		error: 'Gagal menyimpan, dicoba lagi otomatis',
		conflict: 'Catatan ini diubah di tab atau perangkat lain. Salin tulisanmu, lalu muat ulang.'
	};
	let dirty = false;
	let timer: ReturnType<typeof setTimeout> | undefined;
	let running: Promise<void> | undefined;

	function changed() {
		dirty = true;
		if (status === 'conflict') return;
		status = 'dirty';
		clearTimeout(timer);
		timer = setTimeout(save, 800);
	}

	async function save(): Promise<void> {
		clearTimeout(timer);
		if (running) await running;
		if (!dirty || !editor || status === 'conflict') return;
		running = send(editor);
		await running;
		running = undefined;
	}

	async function send(editor: Editor) {
		dirty = false;
		status = 'saving';
		try {
			const response = await fetch('/api/catatan', {
				method: 'PUT',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					id,
					updated_at: updatedAt,
					problem_id: problem?.id,
					title,
					content: editor.getJSON(),
					excerpt: editor.getText({ blockSeparator: ' ' }).trim()
				})
			});
			if (response.status === 409) {
				dirty = true;
				status = 'conflict';
				return;
			}
			if (!response.ok) throw new Error(await response.text());
			const saved: { id: string; updated_at: string } = await response.json();
			const created = !id;
			id = saved.id;
			updatedAt = saved.updated_at;
			if (dirty) changed();
			else status = 'saved';
			if (created) oncreate?.(saved.id);
			onsaved?.();
		} catch {
			dirty = true;
			status = 'error';
			timer = setTimeout(save, 8000);
		}
	}

	beforeNavigate(async (navigation) => {
		if (!dirty && !running) return;
		navigation.cancel();
		if (navigation.willUnload || !navigation.to) return;
		await save();
		if (!dirty || confirm('Tulisanmu belum tersimpan. Tinggalkan halaman ini?')) {
			dirty = false;
			await goto(navigation.to.url);
		}
	});

	/** Baris baru di blok kode mengikuti indentasi baris sebelumnya. */
	const CodeBlock = CodeBlockLowlight.extend({
		addKeyboardShortcuts() {
			const inherited = this.parent?.() ?? {};
			return {
				...inherited,
				Enter: (props) => {
					const { $from: at, empty } = props.editor.state.selection;
					if (!empty || at.parent.type !== this.type) return false;
					const line = at.parent.textBetween(0, at.parentOffset).split('\n').at(-1)!;
					const indent = line.match(/^\s*/)![0] + (/[:{([]\s*$/.test(line) ? '    ' : '');
					if (!indent) return inherited.Enter?.(props) ?? false;
					return props.editor.commands.command(({ tr }) => {
						tr.insertText(`\n${indent}`).scrollIntoView();
						return true;
					});
				}
			};
		}
	});

	onMount(() => {
		const instance = new Editor({
			element: body,
			content: (initial?.content as JSONContent) ?? '',
			extensions: [
				StarterKit.configure({
					codeBlock: false,
					heading: { levels: [2, 3] },
					link: { openOnClick: false, defaultProtocol: 'https' }
				}),
				CodeBlock.configure({
					lowlight: createLowlight(common),
					defaultLanguage: 'python',
					enableTabIndentation: true,
					tabSize: 4
				}),
				Placeholder.configure({ placeholder }),
				BubbleMenu.configure({
					element: bubble,
					shouldShow: ({ editor, from, to }) =>
						from !== to && !editor.isActive('codeBlock') && (editor.isFocused || bubble.contains(document.activeElement))
				})
			],
			editorProps: { attributes: { class: 'prose-note code-colors min-h-64', 'aria-label': label, 'aria-multiline': 'true', role: 'textbox' } },
			onUpdate: changed,
			onSelectionUpdate: () => (linking = false),
			onTransaction: () => version++
		});
		editor = instance;
		return () => {
			clearTimeout(timer);
			instance.destroy();
		};
	});

	const run = () => editor!.chain().focus();
	const inline = [
		{ label: 'Tebal', icon: Bold, active: () => editor!.isActive('bold'), act: () => run().toggleBold().run() },
		{ label: 'Miring', icon: Italic, active: () => editor!.isActive('italic'), act: () => run().toggleItalic().run() },
		{ label: 'Kode dalam baris', icon: Code, active: () => editor!.isActive('code'), act: () => run().toggleCode().run() }
	];
	const blocks = [
		{ label: 'Judul besar', icon: Heading2, active: () => editor!.isActive('heading', { level: 2 }), act: () => run().toggleHeading({ level: 2 }).run() },
		{ label: 'Judul kecil', icon: Heading3, active: () => editor!.isActive('heading', { level: 3 }), act: () => run().toggleHeading({ level: 3 }).run() },
		{ label: 'Daftar', icon: List, active: () => editor!.isActive('bulletList'), act: () => run().toggleBulletList().run() },
		{ label: 'Daftar bernomor', icon: ListOrdered, active: () => editor!.isActive('orderedList'), act: () => run().toggleOrderedList().run() },
		{ label: 'Kutipan', icon: Quote, active: () => editor!.isActive('blockquote'), act: () => run().toggleBlockquote().run() },
		{ label: 'Blok kode', icon: SquareCode, active: () => editor!.isActive('codeBlock'), act: () => run().toggleCodeBlock().run() }
	];

	function openLink() {
		href = editor!.getAttributes('link').href ?? '';
		linking = true;
	}
	function applyLink(event: SubmitEvent) {
		event.preventDefault();
		const chain = run().extendMarkRange('link');
		if (href.trim()) chain.setLink({ href: /^[a-z]+:/i.test(href.trim()) ? href.trim() : `https://${href.trim()}` }).run();
		else chain.unsetLink().run();
		linking = false;
	}
	function focusOnMount(node: HTMLInputElement) {
		node.focus();
	}
	function shortcut(event: KeyboardEvent) {
		if ((event.ctrlKey || event.metaKey) && event.key === 's') {
			event.preventDefault();
			save();
		}
	}
</script>

<svelte:window onkeydown={shortcut} />

{#snippet tool(item: (typeof inline)[number], onDark: boolean)}
	{const active = $derived(version >= 0 && !!editor && item.active())}
	<button
		type="button"
		class={[
			'grid size-9 shrink-0 place-items-center rounded-md',
			onDark ? 'hover:bg-white/15' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
			active && (onDark ? 'bg-white/25' : 'bg-secondary text-foreground')
		]}
		title={item.label}
		aria-label={item.label}
		aria-pressed={active}
		disabled={!editor}
		onclick={item.act}
	>
		<item.icon weight="bold" class="size-4.5" aria-hidden="true" />
	</button>
{/snippet}

<div>
	<div class="sticky top-0 z-10 flex min-h-12 flex-wrap items-center justify-between gap-x-4 border-b bg-background py-1">
		<div class="-ml-2 flex" role="toolbar" aria-label="Format paragraf">
			{#each blocks as item (item.label)}{@render tool(item, false)}{/each}
		</div>
		<p class={['text-sm', status === 'error' || status === 'conflict' ? 'text-destructive' : 'text-muted-foreground']} role="status">
			{messages[status]}
		</p>
	</div>

	{#if !problem}
		<textarea
			class="mt-8 field-sizing-content w-full resize-none text-4xl leading-tight font-bold outline-none placeholder:text-muted-foreground"
			rows="1"
			maxlength="300"
			placeholder="Judul"
			aria-label="Judul catatan"
			bind:value={title}
			oninput={changed}
			onkeydown={(event) => {
				if (event.key !== 'Enter') return;
				event.preventDefault();
				// commands.focus menunggu satu frame, jadi huruf pertama bisa masuk ke judul.
				editor?.view.focus();
			}}
		></textarea>
	{/if}

	<div class="mt-6" bind:this={body}></div>

	<div
		bind:this={bubble}
		class="z-20 flex items-center rounded-lg bg-foreground p-1 text-background"
		style="visibility: hidden; position: absolute"
		role="toolbar"
		aria-label="Format teks"
	>
		{#if linking}
			<form class="flex items-center gap-1" onsubmit={applyLink}>
				<input
					class="h-9 w-56 bg-transparent px-2 text-sm outline-none placeholder:text-background/70"
					aria-label="Alamat tautan"
					placeholder="Tempel alamat tautan"
					bind:value={href}
					{@attach focusOnMount}
					onkeydown={(event) => {
						if (event.key === 'Escape') {
							linking = false;
							editor?.commands.focus();
						}
					}}
				/>
				<button class="h-9 rounded-md px-3 text-sm font-medium hover:bg-white/15">Pasang</button>
			</form>
		{:else}
			{#each inline as item (item.label)}{@render tool(item, true)}{/each}
			{@render tool({ label: 'Tautan', icon: Link, active: () => editor!.isActive('link'), act: openLink as () => boolean & void }, true)}
		{/if}
	</div>
</div>
