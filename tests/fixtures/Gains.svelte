<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	let { level, extra }: { level: number; extra: boolean } = $props();
</script>

<gain
	gain={level}
	channelCount={1}
	// @ts-expect-error unknown attributes are a type error, but ignored at runtime
	madeUp={42}
>
	<gain gain={0.5}></gain>
	{#if extra}
		<gain gain={0.1}></gain>
	{/if}
</gain>
