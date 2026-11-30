<script lang="ts">
	import { asset } from '$app/paths';
	import { getAudioContext } from '#lib/index.js';
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { published } from '../../../docs/published.js';
	import SpeakerIcon from '../../../docs/SpeakerIcon.svelte';
	import Slider from '../../../docs/Slider.svelte';
	import Noise from './Noise.svelte';
	import noiseSource from './Noise.svelte?raw';
	import processorSource from '../../../../static/noise-processor.js?raw';

	const loading = getAudioContext().audioWorklet.addModule(asset('noise-processor.js'));

	let playing = $state(false);
	let amount = $state(1);
	let cutoff = $state(2000);
	let volume = $state(0.1);
</script>

<svelte:head>
	<title>Noise worklet · svelte-audio-renderer</title>
</svelte:head>

<h1>Noise worklet</h1>
<p class="lead">
	A custom processor loaded with <code>audioWorklet.addModule()</code>. Its <code>amount</code>
	AudioParam is set like any built-in one.
</p>

<section class="demo" aria-label="Demo">
	{#await loading}
		<p class="status" role="status">Loading the processor…</p>
	{:then}
		<div class="demo__row">
			<button class="btn btn--primary" type="button" onclick={() => (playing = !playing)}>
				<SpeakerIcon off={playing} />
				{playing ? 'Stop' : 'Play'}
			</button>
		</div>
		<div class="sliders">
			<Slider label="Amount" bind:value={amount} min={0} max={1} step={0.01} />
			<Slider label="Lowpass" bind:value={cutoff} min={100} max={10000} step={10} unit="Hz" />
			<Slider label="Volume" bind:value={volume} min={0} max={1} step={0.01} />
		</div>

		{#if playing}
			<Noise {amount} {cutoff} {volume} />
		{/if}
	{:catch error}
		<p class="status" role="alert">Could not load the processor: {String(error)}</p>
	{/await}
</section>

<h2 id="source">Source</h2>
<CodeBlock code={published(noiseSource)} lang="svelte" filename="Noise.svelte" />
<CodeBlock code={published(processorSource)} lang="js" filename="static/noise-processor.js" />
