<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import { getAudioContext } from '#lib/index.js';
	import { pluckLoop } from '../effects-rack/sources.js';
	import { tickLoop, type SoundSource } from './sounds.js';

	interface Props {
		sources: SoundSource[];
		panningModel: PanningModelType;
		distanceModel: DistanceModelType;
		rolloff: number;
		volume: number;
	}

	let { sources, panningModel, distanceModel, rolloff, volume }: Props = $props();

	const context = getAudioContext();
	const plucks = pluckLoop(context);
	const ticks = tickLoop(context);
</script>

<!-- the listener stays at the origin facing -z; each source sits in its own panner -->
<gain gain={volume}>
	{#each sources as source (source.id)}
		{#if source.on}
			<panner
				{panningModel}
				{distanceModel}
				rolloffFactor={rolloff}
				refDistance={1}
				maxDistance={20}
				positionX={source.x}
				positionY={0}
				positionZ={source.z}
			>
				{#if source.kind === 'plucks'}
					<bufferSource buffer={plucks} loop></bufferSource>
				{:else if source.kind === 'ticks'}
					<bufferSource buffer={ticks} loop></bufferSource>
				{:else}
					<biquadFilter type="lowpass" frequency={500}>
						<oscillator type="sawtooth" frequency={110}></oscillator>
						<oscillator type="sawtooth" frequency={110} detune={9}></oscillator>
					</biquadFilter>
				{/if}
			</panner>
		{/if}
	{/each}
</gain>
