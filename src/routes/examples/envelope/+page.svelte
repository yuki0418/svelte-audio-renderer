<script lang="ts">
	import { getAudioContext } from '#lib/index.js';
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { published } from '../../../docs/published.js';
	import SpeakerIcon from '../../../docs/SpeakerIcon.svelte';
	import Slider from '../../../docs/Slider.svelte';
	import Note from './Note.svelte';
	import noteSource from './Note.svelte?raw';
	import envelopeSource from './envelope.ts?raw';
	import type { Envelope } from './envelope.js';
	import { Voices } from './voices.svelte.js';

	const voices = new Voices(getAudioContext());

	let envelope = $state<Envelope>({ attack: 0.05, decay: 0.3, sustain: 0.5, release: 0.8 });
	let volume = $state(0.2);
	let held: number | undefined;

	function press() {
		held = voices.press(220);
	}

	function release() {
		if (held !== undefined) voices.release(held);
		held = undefined;
	}
</script>

<svelte:head>
	<title>Envelope · svelte-audio-renderer</title>
</svelte:head>

<h1>Envelope</h1>
<p class="lead">
	Hold the button. The gain follows attack, decay and sustain with AudioParam automation while held,
	then release after you let go. The note is removed only when its release has finished.
</p>

<section class="demo" aria-label="Demo">
	<div class="demo__row">
		<button
			class="btn btn--primary"
			type="button"
			onpointerdown={press}
			onpointerup={release}
			onpointerleave={release}
		>
			<SpeakerIcon />
			Hold to play
		</button>
		<span class="status">Sounding notes: {voices.list.length}</span>
	</div>
	<div class="sliders">
		<Slider label="Attack" bind:value={envelope.attack} min={0.01} max={2} step={0.01} unit="s" />
		<Slider label="Decay" bind:value={envelope.decay} min={0.01} max={2} step={0.01} unit="s" />
		<Slider label="Sustain" bind:value={envelope.sustain} min={0} max={1} step={0.01} />
		<Slider label="Release" bind:value={envelope.release} min={0.01} max={2} step={0.01} unit="s" />
		<Slider label="Volume" bind:value={volume} min={0} max={1} step={0.01} />
	</div>
</section>

{#each voices.list as voice (voice.id)}
	<Note
		frequency={voice.frequency}
		{envelope}
		{volume}
		releasedAt={voice.releasedAt}
		onended={() => voices.remove(voice.id)}
	/>
{/each}

<h2 id="source">Source</h2>
<CodeBlock code={published(noteSource)} lang="svelte" filename="Note.svelte" />
<CodeBlock code={published(envelopeSource)} lang="ts" filename="envelope.ts" />
