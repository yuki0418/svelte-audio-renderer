<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import type { Voice as VoiceState } from '../envelope/voices.svelte.js';
	import type { Patch } from './patch.js';
	import Voice from './Voice.svelte';

	interface Props {
		voices: VoiceState[];
		patch: Patch;
		volume: number;
		onended: (id: number) => void;
	}

	let { voices, patch, volume, onended }: Props = $props();
</script>

<!-- a compressor keeps chords from clipping as voices add up -->
<dynamicsCompressor threshold={-12} ratio={4}>
	<gain gain={volume}>
		{#each voices as voice (voice.id)}
			<Voice
				frequency={voice.frequency}
				{patch}
				releasedAt={voice.releasedAt}
				onended={() => onended(voice.id)}
			/>
		{/each}
	</gain>
</dynamicsCompressor>
