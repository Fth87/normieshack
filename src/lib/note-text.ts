import type { Json } from './database.types';

type DocNode = { type?: string; text?: string; attrs?: Record<string, unknown>; content?: DocNode[] };

/** Plain text of an editor document. Code blocks keep their ``` fences. */
export function docToText(node: DocNode): string {
	const children = node.content ?? [];
	switch (node.type) {
		case 'text':
			return node.text ?? '';
		case 'hardBreak':
			return '\n';
		case 'horizontalRule':
			return '---';
		case 'codeBlock':
			return `\`\`\`${node.attrs?.language ?? ''}\n${children.map(docToText).join('')}\n\`\`\``;
		case 'heading':
			return `${'#'.repeat(Number(node.attrs?.level) || 2)} ${children.map(docToText).join('')}`;
		case 'paragraph':
			return children.map(docToText).join('');
		case 'bulletList':
		case 'orderedList':
			return children.map((item, i) => `${node.type === 'orderedList' ? `${i + 1}.` : '-'} ${docToText(item)}`).join('\n');
		default:
			return children.map(docToText).join('\n\n');
	}
}

/** Editor blocks from plain text with ``` fences. Blank lines separate paragraphs. */
export function textToBlocks(text: string): DocNode[] {
	// Odd parts are the insides of code fences. A fence that is never closed runs to the end.
	return text.replaceAll('\r\n', '\n').split(/^```/m).flatMap((part, i) => {
		if (i % 2) {
			const [language, ...code] = part.split('\n');
			const body = code.join('\n').replace(/\n$/, '');
			return [{ type: 'codeBlock', attrs: { language: language.trim() || null }, content: body ? [{ type: 'text', text: body }] : [] }];
		}
		return part
			.split(/\n\s*\n/)
			.map((paragraph) => paragraph.trim())
			.filter(Boolean)
			.map((paragraph) => ({
				type: 'paragraph',
				content: paragraph.split('\n').flatMap((line, n) => [...(n ? [{ type: 'hardBreak' }] : []), ...(line ? [{ type: 'text', text: line }] : [])])
			}));
	});
}

export const toContent = (blocks: DocNode[]) => ({ type: 'doc', content: blocks }) as NonNullable<Json>;
