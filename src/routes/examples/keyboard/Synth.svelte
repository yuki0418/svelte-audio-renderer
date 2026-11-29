<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	interface Props {
		notes: { id: string; freq: number }[];
		keyed: boolean;
	}

	let { notes, keyed }: Props = $props();
</script>

<gain gain={0.1}>
	{#if keyed}
		{#each notes as note (note.id)}
			<oscillator type="triangle" frequency={note.freq}></oscillator>
		{/each}
	{:else}
		<!-- eslint-disable-next-line svelte/require-each-key -- unkeyed on purpose, to hear the difference -->
		{#each notes as note}
			<oscillator type="triangle" frequency={note.freq}></oscillator>
		{/each}
	{/if}
</gain>
