<script lang="ts">
	import type { Snippet } from 'svelte';
	import { setAudioContext } from '#lib/index.js';

	interface Props {
		children: Snippet;
	}

	let { children }: Props = $props();

	let context: AudioContext | undefined;

	function audioContext(): AudioContext {
		return (context ??= new AudioContext());
	}

	setAudioContext(audioContext);

	// browsers keep audio suspended until the user interacts; the first press anywhere resumes it
	function resume() {
		void audioContext().resume();
	}
</script>

<svelte:window onpointerdown={resume} onkeydown={resume} />

{@render children()}
