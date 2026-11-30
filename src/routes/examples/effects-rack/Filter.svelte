<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		mode: BiquadFilterType;
		frequency: number;
		resonance: number;
		children: Snippet;
	}

	let { mode, frequency, resonance, children }: Props = $props();
</script>

<biquadFilter type={mode} {frequency} Q={resonance}>
	{@render children()}
</biquadFilter>
