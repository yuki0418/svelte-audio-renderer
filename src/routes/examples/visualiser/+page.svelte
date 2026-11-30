<script lang="ts">
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { published } from '../../../docs/published.js';
	import SpeakerIcon from '../../../docs/SpeakerIcon.svelte';
	import Slider from '../../../docs/Slider.svelte';
	import Scope from './Scope.svelte';
	import scopeSource from './Scope.svelte?raw';

	let playing = $state(false);
	let type = $state<OscillatorType>('sawtooth');
	let frequency = $state(110);
	let volume = $state(0.2);
	let analyser = $state.raw<AnalyserNode>();
	let canvas = $state<HTMLCanvasElement>();

	function setAnalyser(node: AnalyserNode | undefined) {
		analyser = node;
	}

	$effect(() => {
		const drawing = canvas?.getContext('2d');
		if (!analyser || !drawing || !canvas) return;

		const width = canvas.width;
		const height = canvas.height;
		drawing.strokeStyle = getComputedStyle(canvas).getPropertyValue('--color-accent');
		drawing.lineWidth = 3;
		const samples = new Float32Array(analyser.fftSize);
		let frame = requestAnimationFrame(function draw() {
			analyser?.getFloatTimeDomainData(samples);
			drawing.clearRect(0, 0, width, height);
			drawing.beginPath();
			samples.forEach((sample, i) => {
				const x = (i / samples.length) * width;
				const y = height / 2 - sample * (height / 2) * 0.85;
				if (i === 0) drawing.moveTo(x, y);
				else drawing.lineTo(x, y);
			});
			drawing.stroke();
			frame = requestAnimationFrame(draw);
		});

		return () => cancelAnimationFrame(frame);
	});
</script>

<svelte:head>
	<title>Visualiser · svelte-audio-renderer</title>
</svelte:head>

<h1>Visualiser</h1>
<p class="lead">
	An <code>analyser</code> sits in the chain. The page reads its waveform every frame with
	<code>getFloatTimeDomainData</code> and draws it on a canvas.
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
				<option>sawtooth</option>
				<option>square</option>
				<option>triangle</option>
				<option>sine</option>
			</select>
		</label>
	</div>
	<canvas
		bind:this={canvas}
		width="1200"
		height="300"
		aria-label="The analyser's waveform, drawn every frame while the tone plays"
	></canvas>
	<div class="sliders">
		<Slider label="Frequency" bind:value={frequency} min={40} max={880} unit="Hz" />
		<Slider label="Volume" bind:value={volume} min={0} max={1} step={0.01} />
	</div>
</section>

{#if playing}
	<Scope {type} {frequency} {volume} onanalyser={setAnalyser} />
{/if}

<h2 id="source">Source</h2>
<CodeBlock code={published(scopeSource)} lang="svelte" filename="Scope.svelte" />

<style>
	canvas {
		display: block;
		width: 100%;
		height: auto;
		border: 1px solid var(--color-border);
		border-radius: 6px;
		background: var(--color-bg);
	}
</style>
