<script lang="ts">
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { published } from '../../../docs/published.js';
	import SpeakerIcon from '../../../docs/SpeakerIcon.svelte';
	import Slider from '../../../docs/Slider.svelte';
	import Tone from './Tone.svelte';
	import toneSource from './Tone.svelte?raw';

	const types: OscillatorType[] = ['sine', 'square', 'sawtooth', 'triangle'];

	let playing = $state(false);
	let type = $state<OscillatorType>('sine');
	let frequency = $state(440);
	let volume = $state(0.2);
</script>

<svelte:head>
	<title>Tone · svelte-audio-renderer</title>
</svelte:head>

<h1>Tone</h1>
<p class="lead">
	An <code>oscillator</code> inside a <code>gain</code>. Its <code>type</code> and
	<code>frequency</code> are attributes, so the controls change the running node.
</p>

<section class="demo" aria-label="Demo">
	<div class="demo__row">
		<button class="btn btn--primary" type="button" onclick={() => (playing = !playing)}>
			<SpeakerIcon off={playing} />
			{playing ? 'Stop' : 'Play'}
		</button>
		<label class="select">
			Wave
			<select bind:value={type}>
				{#each types as option (option)}
					<option>{option}</option>
				{/each}
			</select>
		</label>
	</div>
	<div class="sliders">
		<Slider label="Frequency" bind:value={frequency} min={55} max={1760} unit="Hz" />
		<Slider label="Volume" bind:value={volume} min={0} max={1} step={0.01} />
	</div>
</section>

{#if playing}
	<Tone {type} {frequency} {volume} />
{/if}

<h2 id="source">Source</h2>
<CodeBlock code={published(toneSource)} lang="svelte" filename="Tone.svelte" />
