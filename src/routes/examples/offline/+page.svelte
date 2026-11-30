<script lang="ts">
	import { flushSync, mount, unmount } from 'svelte';
	import { createRoot, getAudioContext, renderer } from '#lib/index.js';
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import SpeakerIcon from '../../../docs/SpeakerIcon.svelte';
	import { published } from '../../../docs/published.js';
	import Slider from '../../../docs/Slider.svelte';
	import Chord from './Chord.svelte';
	import chordSource from './Chord.svelte?raw';
	import Player from './Player.svelte';

	const sampleRate = getAudioContext().sampleRate;
	const duration = 2;
	const chords: Record<string, number[]> = {
		'C major': [262, 330, 392],
		'A minor': [220, 262, 330],
		'F major': [175, 220, 262]
	};

	let chord = $state('C major');
	let rendered = $state.raw<AudioBuffer>();
	let playing = $state(false);
	let volume = $state(1);
	let renderTime = $state<number>();

	async function renderChord() {
		const context = new OfflineAudioContext(1, sampleRate * duration, sampleRate);
		const app = mount(Chord, {
			renderer,
			target: createRoot({ context }),
			props: { frequencies: chords[chord], duration }
		});
		flushSync();

		const startedAt = performance.now();
		rendered = await context.startRendering();
		renderTime = performance.now() - startedAt;
		await unmount(app);
	}

	const renderSource = `
async function renderChord() {
	const context = new OfflineAudioContext(1, sampleRate * duration, sampleRate);
	const app = mount(Chord, {
		renderer,
		target: createRoot({ context }),
		props: { frequencies: chords[chord], duration }
	});
	flushSync();

	rendered = await context.startRendering();
	await unmount(app);
}`;
</script>

<svelte:head>
	<title>Offline render · svelte-audio-renderer</title>
</svelte:head>

<h1>Offline render</h1>
<p class="lead">
	The same components, mounted with <code>createRoot</code> into an
	<code>OfflineAudioContext</code>. It renders {duration} s of audio as fast as the CPU allows, into an
	<code>AudioBuffer</code>
	that a <code>bufferSource</code> then plays.
</p>

<section class="demo" aria-label="Demo">
	<div class="demo__row">
		<label class="select">
			Chord
			<select bind:value={chord}>
				{#each Object.keys(chords) as name (name)}
					<option>{name}</option>
				{/each}
			</select>
		</label>
		<button class="btn btn--primary" type="button" onclick={renderChord}>Render</button>
	</div>

	{#if rendered}
		<div class="demo__row">
			<button class="btn" type="button" disabled={playing} onclick={() => (playing = true)}>
				<SpeakerIcon />
				Play the buffer
			</button>
			<span class="status" role="status">
				Rendered {rendered.duration} s in {renderTime?.toFixed(0)} ms.
			</span>
		</div>
	{/if}

	<div class="sliders">
		<Slider label="Volume" bind:value={volume} min={0} max={1} step={0.01} />
	</div>
</section>

{#if playing && rendered}
	<Player buffer={rendered} {volume} onended={() => (playing = false)} />
{/if}

<h2 id="source">Source</h2>
<CodeBlock code={renderSource} lang="ts" filename="+page.svelte" />
<CodeBlock code={published(chordSource)} lang="svelte" filename="Chord.svelte" />
