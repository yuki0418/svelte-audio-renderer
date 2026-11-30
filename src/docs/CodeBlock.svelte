<script lang="ts">
	import { highlight, type Language } from './highlight.js';

	interface Props {
		code: string;
		lang: Language;
		filename?: string;
	}

	let { code, lang, filename }: Props = $props();

	let copied = $state(false);

	async function copy() {
		await navigator.clipboard.writeText(code);
		copied = true;
		setTimeout(() => (copied = false), 1500);
	}
</script>

<figure class="code">
	{#snippet copyButton()}
		<button class="copy" type="button" onclick={copy} aria-live="polite">
			{copied ? 'Copied' : 'Copy'}
		</button>
	{/snippet}

	{#if filename}
		<figcaption>
			<span>{filename}</span>
			{@render copyButton()}
		</figcaption>
	{:else}
		<div class="corner">{@render copyButton()}</div>
	{/if}
	{#await highlight(code.trim(), lang)}
		<pre><code>{code.trim()}</code></pre>
	{:then html}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- shiki's output for code written in this repo -->
		{@html html}
	{/await}
</figure>

<style>
	.code {
		position: relative;
		margin: 1rem 0 0;
		min-width: 0;
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-bg-soft);
	}

	figcaption {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.35rem 0.5rem 0.35rem 1rem;
		border-bottom: 1px solid var(--color-border);
		color: var(--color-muted);
		font: 0.8rem var(--font-mono);
	}

	.corner {
		position: absolute;
		top: 0.5rem;
		right: 0.5rem;
	}

	.copy {
		padding: 0.15rem 0.5rem;
		border: 1px solid var(--color-border);
		border-radius: 4px;
		background: var(--color-bg);
		color: var(--color-muted);
		font-size: 0.75rem;
		cursor: pointer;
		opacity: 0;
		transition: opacity var(--duration);
	}

	figcaption .copy {
		opacity: 1;
	}

	.code:hover .copy,
	.copy:focus-visible {
		opacity: 1;
	}

	.copy:hover {
		color: var(--color-text);
	}

	.code :global(pre) {
		margin: 0;
		padding: 0.9rem 1rem;
		overflow-x: auto;
		background: transparent !important;
		font-size: 0.82rem;
		line-height: 1.65;
		tab-size: 2;
	}

	.code :global(.shiki span) {
		color: var(--shiki-light);
	}

	:global([data-theme='dark']) .code :global(.shiki span) {
		color: var(--shiki-dark);
	}

	@media (hover: none) {
		.copy {
			opacity: 1;
		}
	}
</style>
