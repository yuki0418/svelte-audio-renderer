<svelte:options customRenderer="../helpers/host-renderer.js" />

<script lang="ts">
	import { setAudioContext } from '#lib/index.js';
	import Tone from './Tone.svelte';

	let {
		createContext,
		show = true,
		onContext
	}: {
		createContext: () => BaseAudioContext;
		show?: boolean;
		onContext?: (context: BaseAudioContext) => void;
	} = $props();

	setAudioContext(() => createContext());
</script>

<page>
	{#if show}
		<Tone {onContext} />
		<Tone />
	{/if}
</page>
