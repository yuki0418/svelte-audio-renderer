<script lang="ts">
	import { resolve } from '$app/paths';
	import { SvelteMap } from 'svelte/reactivity';
	import { getAudioContext } from '#lib/index.js';
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { published } from '../../../docs/published.js';
	import Slider from '../../../docs/Slider.svelte';
	import Note from '../envelope/Note.svelte';
	import voicesSource from '../envelope/voices.svelte.ts?raw';
	import type { Envelope } from '../envelope/envelope.js';
	import { Voices } from '../envelope/voices.svelte.js';

	interface Key {
		label: string;
		note: number;
		black: boolean;
	}

	const keys: Key[] = [
		{ label: 'a', note: 60, black: false },
		{ label: 'w', note: 61, black: true },
		{ label: 's', note: 62, black: false },
		{ label: 'e', note: 63, black: true },
		{ label: 'd', note: 64, black: false },
		{ label: 'f', note: 65, black: false },
		{ label: 't', note: 66, black: true },
		{ label: 'g', note: 67, black: false },
		{ label: 'y', note: 68, black: true },
		{ label: 'h', note: 69, black: false },
		{ label: 'u', note: 70, black: true },
		{ label: 'j', note: 71, black: false },
		{ label: 'k', note: 72, black: false }
	];

	const envelope: Envelope = { attack: 0.01, decay: 0.2, sustain: 0.6, release: 0.4 };
	const voices = new Voices(getAudioContext());
	const held = new SvelteMap<string, number>();

	let type = $state<OscillatorType>('sawtooth');
	let volume = $state(0.15);

	function frequencyOf(note: number): number {
		return 440 * 2 ** ((note - 69) / 12);
	}

	function press(key: Key) {
		if (held.has(key.label)) return;
		held.set(key.label, voices.press(frequencyOf(key.note)));
	}

	function release(key: Key) {
		const id = held.get(key.label);
		if (id === undefined) return;
		voices.release(id);
		held.delete(key.label);
	}

	function keyFor(event: KeyboardEvent): Key | undefined {
		return keys.find((key) => key.label === event.key.toLowerCase());
	}

	function onkeydown(event: KeyboardEvent) {
		const key = keyFor(event);
		if (key && !event.repeat) press(key);
	}

	function onkeyup(event: KeyboardEvent) {
		const key = keyFor(event);
		if (key) release(key);
	}
</script>

<svelte:window {onkeydown} {onkeyup} />

<svelte:head>
	<title>Keyboard · svelte-audio-renderer</title>
</svelte:head>

<h1>Keyboard</h1>
<p class="lead">
	Every note is its own voice in a keyed <code>{'{#each}'}</code>, so notes overlap and each one
	releases on its own. Play with the keys <kbd>a</kbd> to <kbd>k</kbd> (black keys on
	<kbd>w e t y u</kbd>) or the mouse.
</p>

<section class="demo" aria-label="Demo">
	<div class="demo__row">
		<label class="select">
			Wave
			<select bind:value={type}>
				<option>sawtooth</option>
				<option>square</option>
				<option>triangle</option>
				<option>sine</option>
			</select>
		</label>
		<span class="status">Sounding voices: {voices.list.length}</span>
	</div>

	<div class="keys">
		{#each keys as key (key.label)}
			<button
				type="button"
				class="key"
				class:black={key.black}
				class:pressed={held.has(key.label)}
				onpointerdown={() => press(key)}
				onpointerup={() => release(key)}
				onpointerleave={() => release(key)}
			>
				{key.label}
			</button>
		{/each}
	</div>

	<div class="sliders">
		<Slider label="Volume" bind:value={volume} min={0} max={1} step={0.01} />
	</div>
</section>

{#each voices.list as voice (voice.id)}
	<Note
		frequency={voice.frequency}
		{envelope}
		{type}
		{volume}
		releasedAt={voice.releasedAt}
		onended={() => voices.remove(voice.id)}
	/>
{/each}

<h2 id="source">Source</h2>
<p>
	The page renders one <code>Note</code> (from the
	<a href={resolve('/examples/envelope')}>Envelope example</a>) per voice. The voices are plain
	state:
</p>
<CodeBlock code={published(voicesSource)} lang="ts" filename="voices.svelte.ts" />

<style>
	.keys {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(0, 1fr);
		align-items: start;
		gap: 3px;
	}

	.key {
		display: flex;
		align-items: end;
		justify-content: center;
		height: 10rem;
		padding-bottom: 0.6rem;
		border: 1px solid var(--color-border);
		border-radius: 0 0 6px 6px;
		background: var(--color-key);
		color: var(--color-muted);
		font: 500 0.8rem / 1 var(--font-mono);
		cursor: pointer;
		touch-action: none;
		transition: background-color var(--duration);
	}

	.black {
		height: 6.5rem;
		border-color: var(--color-key-black);
		background: var(--color-key-black);
		color: var(--color-on-key-black);
	}

	.key:active,
	.pressed {
		background: var(--color-accent);
		border-color: var(--color-accent);
		color: var(--color-on-accent);
	}

	@media (max-width: 40rem) {
		.key {
			height: 8rem;
		}

		.black {
			height: 5rem;
		}
	}
</style>
