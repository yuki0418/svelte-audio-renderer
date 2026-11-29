<script lang="ts">
	import { setAudioContext } from '#lib/index.js';
	import Tone from './Tone.svelte';

	let { createContext }: { createContext: () => BaseAudioContext } = $props();

	setAudioContext(() => createContext());
</script>

<h1>Synth</h1>
<Tone />
