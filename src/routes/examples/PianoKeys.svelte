<script lang="ts">
	import { SvelteMap } from 'svelte/reactivity';

	interface Props {
		octave?: number;
		onpress: (note: number) => void;
		onrelease: (note: number) => void;
	}

	interface Key {
		label: string;
		semitone: number;
		black: boolean;
	}

	let { octave = 0, onpress, onrelease }: Props = $props();

	const keys: Key[] = [
		{ label: 'a', semitone: 0, black: false },
		{ label: 'w', semitone: 1, black: true },
		{ label: 's', semitone: 2, black: false },
		{ label: 'e', semitone: 3, black: true },
		{ label: 'd', semitone: 4, black: false },
		{ label: 'f', semitone: 5, black: false },
		{ label: 't', semitone: 6, black: true },
		{ label: 'g', semitone: 7, black: false },
		{ label: 'y', semitone: 8, black: true },
		{ label: 'h', semitone: 9, black: false },
		{ label: 'u', semitone: 10, black: true },
		{ label: 'j', semitone: 11, black: false },
		{ label: 'k', semitone: 12, black: false }
	];

	// the note each held key started, so changing the octave mid-note still releases the right one
	const held = new SvelteMap<string, number>();

	function press(key: Key) {
		if (held.has(key.label)) return;
		const note = 60 + octave * 12 + key.semitone;
		held.set(key.label, note);
		onpress(note);
	}

	function release(key: Key) {
		const note = held.get(key.label);
		if (note === undefined) return;
		held.delete(key.label);
		onrelease(note);
	}

	function keyFor(event: KeyboardEvent): Key | undefined {
		// letters typed into a select choose an option; they are not notes
		if (event.target instanceof HTMLSelectElement || event.metaKey || event.ctrlKey) return;
		return keys.find((key) => key.label === event.key.toLowerCase());
	}

	function onkeydown(event: KeyboardEvent) {
		const key = keyFor(event);
		if (key && !event.repeat) press(key);
	}

	function onkeyup(event: KeyboardEvent) {
		const key = keyFor(event);
		if (key) release(key);
	}
</script>

<svelte:window {onkeydown} {onkeyup} />

<div class="keys">
	{#each keys as key (key.label)}
		<button
			type="button"
			class="key"
			class:black={key.black}
			class:pressed={held.has(key.label)}
			onpointerdown={() => press(key)}
			onpointerup={() => release(key)}
			onpointerleave={() => release(key)}
		>
			{key.label}
		</button>
	{/each}
</div>

<style>
	.keys {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(0, 1fr);
		align-items: start;
		gap: 3px;
	}

	.key {
		display: flex;
		align-items: end;
		justify-content: center;
		height: 10rem;
		padding-bottom: 0.6rem;
		border: 1px solid var(--color-border);
		border-radius: 0 0 6px 6px;
		background: var(--color-key);
		color: var(--color-muted);
		font: 500 0.8rem / 1 var(--font-mono);
		cursor: pointer;
		touch-action: none;
		transition: background-color var(--duration);
	}

	.black {
		height: 6.5rem;
		border-color: var(--color-key-black);
		background: var(--color-key-black);
		color: var(--color-on-key-black);
	}

	.key:active,
	.pressed {
		background: var(--color-accent);
		border-color: var(--color-accent);
		color: var(--color-on-accent);
	}

	@media (max-width: 40rem) {
		.key {
			height: 8rem;
		}

		.black {
			height: 5rem;
		}
	}
</style>
