<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	let { buffer }: { buffer: AudioBuffer } = $props();
</script>

<bufferSource {buffer}></bufferSource>
