<script lang="ts">
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { published } from '../../../docs/published.js';
	import SpeakerIcon from '../../../docs/SpeakerIcon.svelte';
	import Slider from '../../../docs/Slider.svelte';
	import Modulated from './Modulated.svelte';
	import modulatedSource from './Modulated.svelte?raw';

	let playing = $state(false);
	let rate = $state(5);
	let vibrato = $state(4);
	let tremolo = $state(0);
	let wah = $state(0);
	let volume = $state(0.2);
</script>

<svelte:head>
	<title>Modulation · svelte-audio-renderer</title>
</svelte:head>

<h1>Modulation</h1>
<p class="lead">
	An LFO (a slow oscillator) connected into an AudioParam with <code>param="…"</code>. Into the
	oscillator's <code>frequency</code> it's vibrato, into a <code>gain</code> it's tremolo, into the
	filter's <code>frequency</code> it's a wah.
</p>

<section class="demo" aria-label="Demo">
	<div class="demo__row">
		<button class="btn btn--primary" type="button" onclick={() => (playing = !playing)}>
			<SpeakerIcon off={playing} />
			{playing ? 'Stop' : 'Play'}
		</button>
	</div>
	<div class="sliders">
		<Slider label="Rate" bind:value={rate} min={0.1} max={20} step={0.1} unit="Hz" />
		<Slider label="Vibrato" bind:value={vibrato} min={0} max={30} step={0.5} unit="Hz" />
		<Slider label="Tremolo" bind:value={tremolo} min={0} max={1} step={0.01} />
		<Slider label="Wah" bind:value={wah} min={0} max={1000} step={10} unit="Hz" />
		<Slider label="Volume" bind:value={volume} min={0} max={1} step={0.01} />
	</div>
</section>

{#if playing}
	<Modulated {rate} {vibrato} {tremolo} {wah} {volume} />
{/if}

<h2 id="source">Source</h2>
<CodeBlock code={published(modulatedSource)} lang="svelte" filename="Modulated.svelte" />
