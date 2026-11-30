<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import { untrack } from 'svelte';
	import { audioNode } from '#lib/index.js';
	import { releaseEnvelope, startEnvelope } from '../envelope/envelope.js';
	import { filterEnvelope, type Patch } from './patch.js';

	interface Props {
		frequency: number;
		patch: Patch;
		releasedAt?: number;
		onended: () => void;
	}

	let { frequency, patch, releasedAt, onended }: Props = $props();

	let amp = $state.raw<GainNode>();
	let filter = $state.raw<ConstantSourceNode>();
	let stopAt = $state<number>();

	// envelopes are read when the note starts and when it is released; every other control is live
	const shapeAmp = audioNode((gain: GainNode) => {
		amp = gain;
		startEnvelope(gain.gain, patch.amp, gain.context.currentTime);
	});

	const shapeFilter = audioNode((source: ConstantSourceNode) => {
		filter = source;
		startEnvelope(source.offset, filterEnvelope(patch), source.context.currentTime);
	});

	$effect(() => {
		const at = releasedAt;
		const gain = amp;
		const source = filter;
		if (at === undefined || !gain || !source) return;
		untrack(() => {
			releaseEnvelope(gain.gain, patch.amp, at);
			releaseEnvelope(source.offset, filterEnvelope(patch), at);
			stopAt = at + patch.amp.release;
		});
	});
</script>

<gain gain={0} {@attach shapeAmp}>
	<biquadFilter type="lowpass" frequency={patch.cutoff} Q={patch.resonance}>
		<!-- the filter envelope: a constantSource shaped from 0 to 1 and back, scaled to Hz and added to the cutoff -->
		<gain gain={patch.filterAmount} param="frequency">
			<constantSource offset={0} stop={stopAt} {onended} {@attach shapeFilter}></constantSource>
		</gain>

		{#if patch.mode === 'fm'}
			<!-- FM: a modulator at ratio × frequency swings the carrier's frequency by index × frequency -->
			<oscillator {frequency} stop={stopAt}>
				<gain gain={patch.index * frequency} param="frequency">
					<oscillator frequency={frequency * patch.ratio} stop={stopAt}></oscillator>
				</gain>
			</oscillator>
		{:else}
			<gain gain={0.5}>
				<oscillator type={patch.waves[0]} {frequency} stop={stopAt}></oscillator>
				<oscillator type={patch.waves[1]} {frequency} detune={patch.detune} stop={stopAt}
				></oscillator>
			</gain>
		{/if}
	</biquadFilter>
</gain>
