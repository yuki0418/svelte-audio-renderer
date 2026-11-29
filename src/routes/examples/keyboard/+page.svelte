<script lang="ts">
	import { mount, unmount, onDestroy } from 'svelte';
	import renderer, { createRoot } from '#lib/renderer.ts';
	import Synth from './Synth.svelte';

	// computer keys -> MIDI note numbers: a C major scale starting at middle C (60)
	const keyToMidi: Record<string, number> = {
		a: 60,
		s: 62,
		d: 64,
		f: 65,
		g: 67,
		h: 69,
		j: 71,
		k: 72
	};
	const midiToFreq = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

	const props = $state<{ notes: { id: string; freq: number }[]; keyed: boolean }>({
		notes: [],
		keyed: true
	});
	let context: AudioContext | null = null;
	let app: ReturnType<typeof mount> | null = null;

	function start() {
		if (app) return;
		context = new AudioContext();
		void context.resume();
		app = mount(Synth, { renderer, target: createRoot({ context }), props });
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.repeat || !(event.key in keyToMidi)) return;
		start();
		if (props.notes.some((note) => note.id === event.key)) return;
		props.notes.push({ id: event.key, freq: midiToFreq(keyToMidi[event.key]) });
	}

	function onkeyup(event: KeyboardEvent) {
		props.notes = props.notes.filter((note) => note.id !== event.key);
	}

	onDestroy(() => {
		if (app) void unmount(app);
		void context?.close();
	});
</script>

<svelte:window {onkeydown} {onkeyup} />

<h1>Keyboard</h1>
<p>Hold the keys <kbd>A S D F G H J K</kbd> to play notes. Hold several for a chord.</p>
<label><input type="checkbox" bind:checked={props.keyed} /> Keyed each</label>
<p>Playing: {props.notes.map((note) => note.id.toUpperCase()).join(' ') || '-'}</p>
