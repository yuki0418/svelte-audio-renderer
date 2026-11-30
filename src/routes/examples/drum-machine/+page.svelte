<script lang="ts">
	import { getAudioContext } from '#lib/index.js';
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { published } from '../../../docs/published.js';
	import Slider from '../../../docs/Slider.svelte';
	import SpeakerIcon from '../../../docs/SpeakerIcon.svelte';
	import DrumMachine from './DrumMachine.svelte';
	import drumMachineSource from './DrumMachine.svelte?raw';
	import drumsSource from './drums.ts?raw';
	import kickSource from './Kick.svelte?raw';
	import { instruments, Sequencer, stepCount, type Instrument } from './sequencer.svelte.js';
	import sequencerSource from './sequencer.svelte.ts?raw';
	import snareSource from './Snare.svelte?raw';

	const sequencer = new Sequencer(getAudioContext());
	const steps = Array.from({ length: stepCount }, (_, step) => step);
	const names: Record<Instrument, string> = { kick: 'Kick', snare: 'Snare', hihat: 'Hi-hat' };

	let volume = $state(0.5);

	$effect(() => () => sequencer.stop());

	function toggle() {
		if (sequencer.playing) sequencer.stop();
		else sequencer.start();
	}

	function remove(id: number) {
		sequencer.remove(id);
	}
</script>

<svelte:head>
	<title>Drum machine · svelte-audio-renderer</title>
</svelte:head>

<h1>Drum machine</h1>
<p class="lead">
	A 16-step sequencer with drums synthesised from oscillators and noise. A timer schedules each hit
	slightly ahead as a component with <code>start={'{time}'}</code>, so it plays exactly on the audio
	clock, and a keyed <code>{'{#each}'}</code> removes it once it has ended.
</p>

<section class="demo" aria-label="Demo">
	<div class="demo__row">
		<button class="btn btn--primary" type="button" onclick={toggle}>
			<SpeakerIcon off={sequencer.playing} />
			{sequencer.playing ? 'Stop' : 'Play'}
		</button>
		<span class="status">Scheduled hits: {sequencer.hits.length}</span>
	</div>

	<div class="grid">
		{#each instruments as instrument (instrument)}
			<div class="row" role="group" aria-label={names[instrument]}>
				<span class="name" aria-hidden="true">{names[instrument]}</span>
				{#each steps as step (step)}
					<button
						type="button"
						class="step"
						class:beat={step % 4 === 0}
						class:current={step === sequencer.currentStep}
						aria-pressed={sequencer.pattern[instrument][step]}
						aria-label="{names[instrument]} step {step + 1}"
						onclick={() => sequencer.toggle(instrument, step)}
					></button>
				{/each}
			</div>
		{/each}
	</div>

	<div class="sliders">
		<Slider label="Tempo" bind:value={sequencer.tempo} min={60} max={180} unit="BPM" />
		<Slider label="Volume" bind:value={volume} min={0} max={1} step={0.01} />
	</div>
</section>

<DrumMachine hits={sequencer.hits} {volume} onended={remove} />

<h2 id="source">Source</h2>
<p>The audio side: one component per drum, and a mixer that renders the scheduled hits.</p>
<CodeBlock code={published(drumMachineSource)} lang="svelte" filename="DrumMachine.svelte" />
<CodeBlock code={published(kickSource)} lang="svelte" filename="Kick.svelte" />
<CodeBlock code={published(snareSource)} lang="svelte" filename="Snare.svelte" />
<CodeBlock code={published(drumsSource)} lang="ts" filename="drums.ts" />

<h3 id="scheduler">The scheduler</h3>
<p>
	Plain state, no audio: it adds hits a little ahead of the audio clock, and follows the clock to
	highlight the step you hear.
</p>
<CodeBlock code={sequencerSource} lang="ts" filename="sequencer.svelte.ts" />

<style>
	.grid {
		display: grid;
		gap: 6px;
		overflow-x: auto;
		padding-bottom: 2px;
	}

	.row {
		display: grid;
		grid-template-columns: 4rem repeat(16, minmax(1.5rem, 1fr));
		align-items: center;
		gap: 4px;
	}

	.name {
		font-size: 0.85rem;
		color: var(--color-muted);
	}

	.step {
		aspect-ratio: 1;
		min-height: 1.5rem;
		border: 1px solid var(--color-border);
		border-radius: 4px;
		background: var(--color-bg);
		cursor: pointer;
		transition: background-color var(--duration);
	}

	.step.beat {
		border-color: var(--color-muted);
	}

	.step:hover {
		background: var(--color-bg-mute);
	}

	.step[aria-pressed='true'] {
		border-color: var(--color-accent);
		background: var(--color-accent);
	}

	.step.current {
		outline: 2px solid var(--color-text);
		outline-offset: 1px;
	}
</style>
