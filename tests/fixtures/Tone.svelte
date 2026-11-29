<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import { getAudioContext } from '#lib/index.js';

	let { onContext }: { onContext?: (context: BaseAudioContext) => void } = $props();

	const context = getAudioContext();
	$effect(() => onContext?.(context));
</script>

<constantSource offset={0.25}></constantSource>
