<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { saturation } from './effects.js';

	interface Props {
		drive: number;
		children: Snippet;
	}

	let { drive, children }: Props = $props();
</script>

<!-- louder into the curve clips harder; the gain after it brings the level back down -->
<gain gain={1 / Math.sqrt(drive)}>
	<waveShaper curve={saturation} oversample="4x">
		<gain gain={drive}>
			{@render children()}
		</gain>
	</waveShaper>
</gain>
