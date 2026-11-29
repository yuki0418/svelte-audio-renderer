<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	let { type, Q }: { type?: BiquadFilterType; Q?: number } = $props();
</script>

<biquadFilter {type} {Q} frequency="1000"></biquadFilter>
