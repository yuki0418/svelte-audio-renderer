<script lang="ts">
	import { SvelteMap } from 'svelte/reactivity';
	import { getAudioContext } from '#lib/index.js';
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { published } from '../../../docs/published.js';
	import Slider from '../../../docs/Slider.svelte';
	import { Voices } from '../envelope/voices.svelte.js';
	import PianoKeys from '../PianoKeys.svelte';
	import { presets, type Patch } from './patch.js';
	import patchSource from './patch.ts?raw';
	import Synth from './Synth.svelte';
	import synthSource from './Synth.svelte?raw';
	import voiceSource from './Voice.svelte?raw';

	const waves: OscillatorType[] = ['sawtooth', 'square', 'triangle', 'sine'];
	const voices = new Voices(getAudioContext());
	const held = new SvelteMap<number, number>();

	let presetName = $state(presets[0].name);
	let patch = $state<Patch>(structuredClone(presets[0].patch));
	let octave = $state(0);
	let volume = $state(0.4);

	function loadPreset() {
		const preset = presets.find((candidate) => candidate.name === presetName);
		if (preset) patch = structuredClone(preset.patch);
	}

	function frequencyOf(note: number): number {
		return 440 * 2 ** ((note - 69) / 12);
	}

	function press(note: number) {
		held.set(note, voices.press(frequencyOf(note)));
	}

	function release(note: number) {
		const id = held.get(note);
		if (id === undefined) return;
		voices.release(id);
		held.delete(note);
	}

	function remove(id: number) {
		voices.remove(id);
	}
</script>

<svelte:head>
	<title>Polyphonic synth · svelte-audio-renderer</title>
</svelte:head>

<h1>Polyphonic synth</h1>
<p class="lead">
	A subtractive and FM synth built from small components. Each voice has two oscillators, a filter
	with its own envelope driven by a <code>constantSource</code>, and an amp envelope. In FM mode an
	oscillator modulates another through <code>param="frequency"</code>.
</p>

<section class="demo" aria-label="Demo">
	<div class="demo__row">
		<label class="select">
			Preset
			<select bind:value={presetName} onchange={loadPreset}>
				{#each presets as preset (preset.name)}
					<option>{preset.name}</option>
				{/each}
			</select>
		</label>
		<label class="select">
			Mode
			<select bind:value={patch.mode}>
				<option value="dual">Two oscillators</option>
				<option value="fm">FM</option>
			</select>
		</label>
		<div class="octave" role="group" aria-label="Octave">
			<button class="btn" type="button" disabled={octave <= -2} onclick={() => octave--}>
				Octave down
			</button>
			<span class="status">Octave {octave >= 0 ? `+${octave}` : octave}</span>
			<button class="btn" type="button" disabled={octave >= 2} onclick={() => octave++}>
				Octave up
			</button>
		</div>
	</div>

	<PianoKeys {octave} onpress={press} onrelease={release} />

	<div class="groups">
		<fieldset>
			<legend>Oscillators</legend>
			{#if patch.mode === 'fm'}
				<div class="sliders">
					<Slider label="Ratio" bind:value={patch.ratio} min={0.5} max={8} step={0.5} />
					<Slider label="Index" bind:value={patch.index} min={0} max={10} step={0.1} />
				</div>
			{:else}
				<div class="demo__row">
					<label class="select">
						Wave 1
						<select bind:value={patch.waves[0]}>
							{#each waves as wave (wave)}
								<option>{wave}</option>
							{/each}
						</select>
					</label>
					<label class="select">
						Wave 2
						<select bind:value={patch.waves[1]}>
							{#each waves as wave (wave)}
								<option>{wave}</option>
							{/each}
						</select>
					</label>
				</div>
				<div class="sliders">
					<Slider label="Detune" bind:value={patch.detune} min={-1200} max={1200} unit="ct" />
				</div>
			{/if}
		</fieldset>

		<fieldset>
			<legend>Filter</legend>
			<div class="sliders">
				<Slider label="Cutoff" bind:value={patch.cutoff} min={50} max={8000} unit="Hz" />
				<Slider label="Resonance" bind:value={patch.resonance} min={0} max={20} step={0.1} />
				<Slider label="Env amount" bind:value={patch.filterAmount} min={0} max={5000} unit="Hz" />
				<Slider
					label="Env decay"
					bind:value={patch.filterDecay}
					min={0.01}
					max={3}
					step={0.01}
					unit="s"
				/>
			</div>
		</fieldset>

		<fieldset>
			<legend>Amp envelope</legend>
			<div class="sliders">
				<Slider
					label="Attack"
					bind:value={patch.amp.attack}
					min={0.001}
					max={2}
					step={0.001}
					unit="s"
				/>
				<Slider
					label="Decay"
					bind:value={patch.amp.decay}
					min={0.01}
					max={3}
					step={0.01}
					unit="s"
				/>
				<Slider label="Sustain" bind:value={patch.amp.sustain} min={0} max={1} step={0.01} />
				<Slider
					label="Release"
					bind:value={patch.amp.release}
					min={0.01}
					max={3}
					step={0.01}
					unit="s"
				/>
			</div>
		</fieldset>

		<fieldset>
			<legend>Output</legend>
			<div class="sliders">
				<Slider label="Volume" bind:value={volume} min={0} max={1} step={0.01} />
			</div>
			<p class="status">Sounding voices: {voices.list.length}</p>
		</fieldset>
	</div>
</section>

<Synth voices={voices.list} {patch} {volume} onended={remove} />

<h2 id="source">Source</h2>
<p>
	One <code>Voice</code> per held note, mixed and compressed by <code>Synth</code>. Changing a
	control updates every sounding voice through its attributes.
</p>
<CodeBlock code={published(voiceSource)} lang="svelte" filename="Voice.svelte" />
<CodeBlock code={published(synthSource)} lang="svelte" filename="Synth.svelte" />
<CodeBlock code={published(patchSource)} lang="ts" filename="patch.ts" />

<style>
	.octave {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-left: auto;
	}

	.groups {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
	}

	fieldset {
		display: grid;
		align-content: start;
		gap: 0.75rem;
		min-width: 0;
		margin: 0;
		padding: 0.75rem 1rem 1rem;
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-bg);
	}

	legend {
		padding: 0 0.35rem;
		font-size: 0.85rem;
		font-weight: 600;
	}

	fieldset :global(.slider) {
		grid-template-columns: 6rem minmax(0, 1fr) 5rem;
	}

	@media (max-width: 60rem) {
		.groups {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
