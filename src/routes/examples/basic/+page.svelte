<script lang="ts">
	import { mount, unmount, onDestroy } from 'svelte';
	import renderer, { createRoot } from '#lib/renderer.js';
	import Tone from './Tone.svelte';

	const props = $state<{
		frequency: number;
		type: OscillatorType;
		volume: number;
		harmony: boolean;
	}>({
		frequency: 440,
		type: 'sine',
		volume: 0.2,
		harmony: false
	});
	let context: AudioContext | null = null;
	let app: ReturnType<typeof mount> | null = null;

	async function play() {
		if (app) return;
		context = new AudioContext(); // the page creates the context…
		await context.resume();
		app = mount(Tone, { renderer, target: createRoot({ context }), props });
	}

	async function stop() {
		if (app) await unmount(app);
		app = null;
		await context?.close(); // …so the page closes it
		context = null;
	}

	onDestroy(() => void stop());
</script>

<h1>Basic tone</h1>
<button onclick={play}>Play</button>
<button onclick={stop}>Stop</button>

<label>
	Frequency <input type="range" min="110" max="880" bind:value={props.frequency} />
	{props.frequency} Hz
</label>
<label>Volume <input type="range" min="0" max="0.5" step="0.01" bind:value={props.volume} /></label>
<select bind:value={props.type}>
	{#each ['sine', 'square', 'sawtooth', 'triangle'] as const as t (t)}
		<option value={t}>{t}</option>
	{/each}
</select>
<label><input type="checkbox" bind:checked={props.harmony} /> Harmony</label>
