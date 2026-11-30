<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	interface Props {
		buffer: AudioBuffer;
		volume: number;
		onended: () => void;
	}

	let { buffer, volume, onended }: Props = $props();
</script>

<gain gain={volume}>
	<bufferSource {buffer} {onended}></bufferSource>
</gain>
