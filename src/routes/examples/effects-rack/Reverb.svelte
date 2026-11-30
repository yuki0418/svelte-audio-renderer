<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { audioNode, getAudioContext } from '#lib/index.js';
	import { impulseResponse } from './effects.js';

	interface Props {
		mix: number;
		children: Snippet;
	}

	let { mix, children }: Props = $props();

	const impulse = impulseResponse(getAudioContext());

	let input = $state.raw<GainNode>();
	let convolver = $state.raw<ConvolverNode>();

	const captureInput = audioNode((node: GainNode) => {
		input = node;
	});
	const captureConvolver = audioNode((node: ConvolverNode) => {
		convolver = node;
	});

	$effect(() => {
		if (input && convolver) input.connect(convolver);
	});
</script>

<gain>
	<gain gain={1 - mix}>
		<gain {@attach captureInput}>
			{@render children()}
		</gain>
	</gain>
	<gain gain={mix}>
		<convolver buffer={impulse} {@attach captureConvolver}></convolver>
	</gain>
</gain>
