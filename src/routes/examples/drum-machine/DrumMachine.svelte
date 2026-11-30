<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import type { Component } from 'svelte';
	import HiHat from './HiHat.svelte';
	import Kick from './Kick.svelte';
	import type { Hit, Instrument } from './sequencer.svelte.js';
	import Snare from './Snare.svelte';

	interface Props {
		hits: Hit[];
		volume: number;
		onended: (id: number) => void;
	}

	let { hits, volume, onended }: Props = $props();

	const drums: Record<Instrument, Component<{ time: number; onended: () => void }>> = {
		kick: Kick,
		snare: Snare,
		hihat: HiHat
	};
</script>

<!-- every hit is a component scheduled ahead of time with start={time}, removed once it has played -->
<gain gain={volume}>
	{#each hits as hit (hit.id)}
		{@const Drum = drums[hit.instrument]}
		<Drum time={hit.time} onended={() => onended(hit.id)} />
	{/each}
</gain>
