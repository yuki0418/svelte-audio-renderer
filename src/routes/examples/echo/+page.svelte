<script lang="ts">
	import { getAudioContext } from '#lib/index.js';
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { published } from '../../../docs/published.js';
	import Slider from '../../../docs/Slider.svelte';
	import { Voices } from '../envelope/voices.svelte.js';
	import Echo from './Echo.svelte';
	import echoSource from './Echo.svelte?raw';

	const context = getAudioContext();
	const voices = new Voices(context);
	const notes = [262, 330, 392, 523];

	let time = $state(0.3);
	let feedback = $state(0.5);
	let volume = $state(0.5);

	function pluck(frequency: number) {
		const id = voices.press(frequency);
		voices.release(id, context.currentTime + 0.15);
	}

	function remove(id: number) {
		voices.remove(id);
	}
</script>

<svelte:head>
	<title>Echo · svelte-audio-renderer</title>
</svelte:head>

<h1>Echo</h1>
<p class="lead">
	A <code>delay</code> whose output is fed back into itself through a <code>gain</code>. A tree
	can't express a loop, so two connections are made by hand with <code>audioNode</code>.
</p>

<section class="demo" aria-label="Demo">
	<div class="demo__row">
		{#each notes as frequency (frequency)}
			<button class="btn" type="button" onclick={() => pluck(frequency)}>
				Pluck {frequency} Hz
			</button>
		{/each}
	</div>
	<div class="sliders">
		<Slider label="Time" bind:value={time} min={0.05} max={1} step={0.01} unit="s" />
		<Slider label="Feedback" bind:value={feedback} min={0} max={0.9} step={0.01} />
		<Slider label="Volume" bind:value={volume} min={0} max={1} step={0.01} />
	</div>
</section>

<Echo voices={voices.list} {time} {feedback} {volume} onended={remove} />

<h2 id="source">Source</h2>
<CodeBlock code={published(echoSource)} lang="svelte" filename="Echo.svelte" />
