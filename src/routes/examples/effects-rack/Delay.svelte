<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { audioNode } from '#lib/index.js';

	interface Props {
		time: number;
		feedback: number;
		mix: number;
		children: Snippet;
	}

	let { time, feedback, mix, children }: Props = $props();

	let input = $state.raw<GainNode>();
	let delay = $state.raw<DelayNode>();
	let loop = $state.raw<GainNode>();

	const captureInput = audioNode((node: GainNode) => {
		input = node;
	});
	const captureDelay = audioNode((node: DelayNode) => {
		delay = node;
	});
	const captureLoop = audioNode((node: GainNode) => {
		loop = node;
	});

	// the input also feeds the delay, and the delay feeds its own loop: two connections a tree can't express
	$effect(() => {
		if (!input || !delay || !loop) return;
		input.connect(delay);
		delay.connect(loop);
	});
</script>

<gain>
	<gain {@attach captureInput}>
		{@render children()}
	</gain>
	<gain gain={mix}>
		<delay maxDelayTime={1} delayTime={time} {@attach captureDelay}>
			<gain gain={feedback} {@attach captureLoop}></gain>
		</delay>
	</gain>
</gain>
