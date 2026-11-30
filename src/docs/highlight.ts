import { createHighlighterCore, type HighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

export type Language = 'svelte' | 'ts' | 'js' | 'sh';

let highlighter: Promise<HighlighterCore> | undefined;

function load(): Promise<HighlighterCore> {
	return (highlighter ??= createHighlighterCore({
		themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
		langs: [
			import('shiki/langs/svelte.mjs'),
			import('shiki/langs/typescript.mjs'),
			import('shiki/langs/javascript.mjs'),
			import('shiki/langs/shellscript.mjs')
		],
		engine: createJavaScriptRegexEngine()
	}));
}

const grammars: Record<Language, string> = {
	svelte: 'svelte',
	ts: 'typescript',
	js: 'javascript',
	sh: 'shellscript'
};

export async function highlight(code: string, language: Language): Promise<string> {
	const loaded = await load();
	return loaded.codeToHtml(code, {
		lang: grammars[language],
		themes: { light: 'github-light', dark: 'github-dark' },
		defaultColor: false
	});
}
