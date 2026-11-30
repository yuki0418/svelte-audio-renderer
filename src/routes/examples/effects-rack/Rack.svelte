<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import { audioNode } from '#lib/index.js';
	import Chain from './Chain.svelte';
	import type { Effect } from './effects.js';
	import type { Input } from './sources.js';

	interface Props {
		input: Input;
		effects: Effect[];
		wet: number;
		volume: number;
	}

	let { input, effects, wet, volume }: Props = $props();

	let source = $state.raw<AudioNode>();
	let chainInput = $state.raw<GainNode>();

	const captureSource = audioNode((node: AudioNode) => {
		source = node;
	});
	const captureChainInput = audioNode((node: GainNode) => {
		chainInput = node;
	});

	// the source feeds the dry path and the chain: fan-out, so the second connection is made by hand.
	// it also keeps the source playing while the chain is rebuilt around a new input
	$effect(() => {
		if (!source || !chainInput) return;
		const from = source;
		const to = chainInput;
		from.connect(to);
		return () => {
			try {
				from.disconnect(to);
			} catch {
				// a removed source has already disconnected everything
			}
		};
	});
</script>

<gain gain={volume}>
	<gain gain={1 - wet}>
		{#if input.kind === 'stream'}
			<mediaStreamSource mediaStream={input.stream} {@attach captureSource}></mediaStreamSource>
		{:else}
			<bufferSource buffer={input.buffer} loop {@attach captureSource}></bufferSource>
		{/if}
	</gain>
	<gain gain={wet}>
		<Chain effects={effects.filter((effect) => effect.enabled)}>
			<gain {@attach captureChainInput}></gain>
		</Chain>
	</gain>
</gain>
