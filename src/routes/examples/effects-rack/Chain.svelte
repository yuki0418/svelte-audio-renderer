<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import type { Snippet } from 'svelte';
	import Chain from './Chain.svelte';
	import Delay from './Delay.svelte';
	import Distortion from './Distortion.svelte';
	import type { Effect } from './effects.js';
	import Filter from './Filter.svelte';
	import Reverb from './Reverb.svelte';

	interface Props {
		effects: Effect[];
		children: Snippet;
	}

	let { effects, children }: Props = $props();

	// the last effect is the outermost node; everything before it is nested inside, down to the input
	const last = $derived(effects.at(-1));
	const before = $derived(effects.slice(0, -1));
</script>

{#snippet inner()}
	<Chain effects={before}>
		{@render children()}
	</Chain>
{/snippet}

{#if !last}
	{@render children()}
{:else if last.type === 'distortion'}
	<Distortion drive={last.drive}>{@render inner()}</Distortion>
{:else if last.type === 'filter'}
	<Filter mode={last.mode} frequency={last.frequency} resonance={last.resonance}>
		{@render inner()}
	</Filter>
{:else if last.type === 'delay'}
	<Delay time={last.time} feedback={last.feedback} mix={last.mix}>{@render inner()}</Delay>
{:else}
	<Reverb mix={last.mix}>{@render inner()}</Reverb>
{/if}
