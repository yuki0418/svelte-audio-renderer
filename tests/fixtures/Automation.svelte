<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import { audioNode } from '#lib/index.js';

	let {
		show = true,
		onNode,
		onCleanup
	}: {
		show?: boolean;
		onNode?: (node: ConstantSourceNode) => void;
		onCleanup?: (node: ConstantSourceNode) => void;
	} = $props();

	const jumpToOneAtHalfSecond = audioNode((source: ConstantSourceNode) => {
		source.offset.setValueAtTime(1, 0.5);
		onNode?.(source);
		return () => onCleanup?.(source);
	});
</script>

{#if show}
	<constantSource offset={0.25} {@attach jumpToOneAtHalfSecond}></constantSource>
{/if}
