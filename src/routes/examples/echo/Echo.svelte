<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import { audioNode } from '#lib/index.js';
	import Note from '../envelope/Note.svelte';
	import type { Envelope } from '../envelope/envelope.js';
	import type { Voice } from '../envelope/voices.svelte.js';

	interface Props {
		voices: Voice[];
		time: number;
		feedback: number;
		volume: number;
		onended: (id: number) => void;
	}

	let { voices, time, feedback, volume, onended }: Props = $props();

	const pluck: Envelope = { attack: 0.005, decay: 0.1, sustain: 0, release: 0.1 };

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

	// a tree can't express "input feeds two places" or a cycle, so these two connections are made by hand;
	// removing the component disconnects every node, which also undoes them
	$effect(() => {
		if (!input || !delay || !loop) return;
		input.connect(delay);
		delay.connect(loop);
	});
</script>

<gain gain={volume}>
	<gain {@attach captureInput}>
		{#each voices as voice (voice.id)}
			<Note
				frequency={voice.frequency}
				envelope={pluck}
				type="triangle"
				volume={0.6}
				releasedAt={voice.releasedAt}
				onended={() => onended(voice.id)}
			/>
		{/each}
	</gain>

	<delay delayTime={time} {@attach captureDelay}>
		<gain gain={feedback} {@attach captureLoop}></gain>
	</delay>
</gain>
