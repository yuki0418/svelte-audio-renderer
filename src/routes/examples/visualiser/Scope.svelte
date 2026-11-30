<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import { audioNode } from '#lib/index.js';

	interface Props {
		type: OscillatorType;
		frequency: number;
		volume: number;
		onanalyser: (analyser: AnalyserNode | undefined) => void;
	}

	let { type, frequency, volume, onanalyser }: Props = $props();

	const shareAnalyser = audioNode((analyser: AnalyserNode) => {
		onanalyser(analyser);
		return () => onanalyser(undefined);
	});
</script>

<!-- the analyser passes sound through unchanged; it only lets you read it -->
<gain gain={volume}>
	<analyser fftSize={2048} {@attach shareAnalyser}>
		<oscillator {type} {frequency}></oscillator>
	</analyser>
</gain>
