<script lang="ts">
	import { resolve } from '$app/paths';
	import { SvelteMap } from 'svelte/reactivity';
	import { getAudioContext } from '#lib/index.js';
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { published } from '../../../docs/published.js';
	import Slider from '../../../docs/Slider.svelte';
	import Note from '../envelope/Note.svelte';
	import PianoKeys from '../PianoKeys.svelte';
	import voicesSource from '../envelope/voices.svelte.ts?raw';
	import type { Envelope } from '../envelope/envelope.js';
	import { Voices } from '../envelope/voices.svelte.js';

	const envelope: Envelope = { attack: 0.01, decay: 0.2, sustain: 0.6, release: 0.4 };
	const voices = new Voices(getAudioContext());
	const held = new SvelteMap<number, number>();

	let type = $state<OscillatorType>('sawtooth');
	let volume = $state(0.15);

	function frequencyOf(note: number): number {
		return 440 * 2 ** ((note - 69) / 12);
	}

	function press(note: number) {
		held.set(note, voices.press(frequencyOf(note)));
	}

	function release(note: number) {
		const id = held.get(note);
		if (id === undefined) return;
		voices.release(id);
		held.delete(note);
	}
</script>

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

	<PianoKeys onpress={press} onrelease={release} />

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
