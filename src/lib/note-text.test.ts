import { expect, test } from 'vitest';
import { docToText, textToBlocks } from './note-text';

test('text survives the trip into the editor format and back', () => {
	const text = 'Sort first.\nThen scan.\n\n```python\ndef f(x):\n\n    return x\n```\n\nTime is O(n log n).';
	const blocks = textToBlocks(text);
	expect(blocks.map((b) => b.type)).toEqual(['paragraph', 'codeBlock', 'paragraph']);
	expect(blocks[1]).toMatchObject({ attrs: { language: 'python' }, content: [{ text: 'def f(x):\n\n    return x' }] });
	expect(docToText({ type: 'doc', content: blocks })).toBe(text);
});

test('an empty code block has no empty text node, which the editor rejects', () => {
	expect(textToBlocks('```\n```')).toEqual([{ type: 'codeBlock', attrs: { language: null }, content: [] }]);
});
