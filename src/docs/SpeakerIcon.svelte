<script lang="ts">
	interface Props {
		off?: boolean;
	}

	let { off = false }: Props = $props();
</script>

<svg viewBox="0 0 24 24" aria-hidden="true">
	<path d="M11 5 6 9H2v6h4l5 4V5z" />
	{#if off}
		<path d="m22 9-6 6M16 9l6 6" />
	{:else}
		<path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
	{/if}
</svg>

<style>
	svg {
		flex: none;
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
