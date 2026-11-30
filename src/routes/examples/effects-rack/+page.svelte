<script lang="ts">
	import { getAudioContext } from '#lib/index.js';
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { published } from '../../../docs/published.js';
	import Slider from '../../../docs/Slider.svelte';
	import SpeakerIcon from '../../../docs/SpeakerIcon.svelte';
	import chainSource from './Chain.svelte?raw';
	import delaySource from './Delay.svelte?raw';
	import { createEffect, effectNames, type Effect, type EffectType } from './effects.js';
	import Rack from './Rack.svelte';
	import rackSource from './Rack.svelte?raw';
	import { pluckLoop, type Input } from './sources.js';

	type SourceKind = 'loop' | 'file' | 'microphone';

	const context = getAudioContext();
	const loop = pluckLoop(context);
	const filterModes: BiquadFilterType[] = ['lowpass', 'highpass', 'bandpass'];

	let sourceKind = $state<SourceKind>('loop');
	let file = $state.raw<AudioBuffer>();
	let stream = $state.raw<MediaStream>();
	let playing = $state(false);
	let error = $state<string>();
	let nextId = 3;
	let effects = $state<Effect[]>([
		createEffect('filter', 0),
		createEffect('delay', 1),
		createEffect('reverb', 2)
	]);
	let adding = $state<EffectType>('distortion');
	let wet = $state(1);
	let volume = $state(0.5);

	const input = $derived<Input | undefined>(
		sourceKind === 'microphone'
			? stream && { kind: 'stream', stream }
			: sourceKind === 'file'
				? file && { kind: 'buffer', buffer: file }
				: { kind: 'buffer', buffer: loop }
	);

	$effect(() => () => stopMicrophone());

	async function toggle() {
		error = undefined;
		if (playing) {
			playing = false;
			stopMicrophone();
			return;
		}
		if (sourceKind === 'microphone' && !stream) {
			try {
				stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			} catch (reason) {
				error = `Could not open the microphone: ${String(reason)}`;
				return;
			}
		}
		playing = true;
	}

	function changeSource() {
		playing = false;
		stopMicrophone();
	}

	function stopMicrophone() {
		stream?.getTracks().forEach((track) => track.stop());
		stream = undefined;
	}

	async function loadFile(event: Event & { currentTarget: HTMLInputElement }) {
		const chosen = event.currentTarget.files?.[0];
		if (!chosen) return;
		error = undefined;
		try {
			file = await context.decodeAudioData(await chosen.arrayBuffer());
		} catch (reason) {
			error = `Could not decode the file: ${String(reason)}`;
		}
	}

	function add() {
		effects.push(createEffect(adding, nextId++));
	}

	function remove(id: number) {
		effects = effects.filter((effect) => effect.id !== id);
	}

	function move(index: number, by: number) {
		const [effect] = effects.splice(index, 1);
		effects.splice(index + by, 0, effect);
	}
</script>

<svelte:head>
	<title>Effects rack · svelte-audio-renderer</title>
</svelte:head>

<h1>Effects rack</h1>
<p class="lead">
	A chain of effects you can add, remove, bypass and reorder. The chain is a recursive component:
	each effect wraps the ones before it as <code>children</code>, so changing the list rebuilds the
	graph to match.
</p>

<section class="demo" aria-label="Demo">
	<div class="demo__row">
		<button
			class="btn btn--primary"
			type="button"
			disabled={!playing && sourceKind === 'file' && !file}
			onclick={toggle}
		>
			<SpeakerIcon off={playing} />
			{playing ? 'Stop' : 'Play'}
		</button>
		<label class="select">
			Source
			<select bind:value={sourceKind} onchange={changeSource}>
				<option value="loop">Plucked loop</option>
				<option value="file">Audio file</option>
				<option value="microphone">Microphone</option>
			</select>
		</label>
		{#if sourceKind === 'file'}
			<input class="file" type="file" accept="audio/*" onchange={loadFile} />
		{/if}
	</div>
	{#if sourceKind === 'microphone'}
		<p class="status">Use headphones, or the speakers feed back into the microphone.</p>
	{/if}
	{#if error}
		<p class="status" role="alert">{error}</p>
	{/if}

	<ol class="rack" aria-label="Effects, from the source to the output">
		{#each effects as effect, index (effect.id)}
			<li class="unit" class:bypassed={!effect.enabled}>
				<div class="unit__head">
					<strong>{effectNames[effect.type]}</strong>
					<label class="toggle">
						<input type="checkbox" bind:checked={effect.enabled} />
						On
					</label>
					<div class="unit__actions">
						<button
							class="btn btn--small"
							type="button"
							disabled={index === 0}
							onclick={() => move(index, -1)}
						>
							Up
						</button>
						<button
							class="btn btn--small"
							type="button"
							disabled={index === effects.length - 1}
							onclick={() => move(index, 1)}
						>
							Down
						</button>
						<button class="btn btn--small" type="button" onclick={() => remove(effect.id)}>
							Remove
						</button>
					</div>
				</div>
				<div class="sliders">
					{#if effect.type === 'distortion'}
						<Slider label="Drive" bind:value={effect.drive} min={1} max={30} step={0.5} />
					{:else if effect.type === 'filter'}
						<label class="select">
							Type
							<select bind:value={effect.mode}>
								{#each filterModes as mode (mode)}
									<option>{mode}</option>
								{/each}
							</select>
						</label>
						<Slider
							label="Frequency"
							bind:value={effect.frequency}
							min={60}
							max={10000}
							unit="Hz"
						/>
						<Slider label="Resonance" bind:value={effect.resonance} min={0} max={20} step={0.1} />
					{:else if effect.type === 'delay'}
						<Slider label="Time" bind:value={effect.time} min={0.05} max={1} step={0.01} unit="s" />
						<Slider label="Feedback" bind:value={effect.feedback} min={0} max={0.9} step={0.01} />
						<Slider label="Mix" bind:value={effect.mix} min={0} max={1} step={0.01} />
					{:else}
						<Slider label="Mix" bind:value={effect.mix} min={0} max={1} step={0.01} />
					{/if}
				</div>
			</li>
		{/each}
	</ol>

	<div class="demo__row">
		<label class="select">
			Effect
			<select bind:value={adding}>
				{#each Object.entries(effectNames) as [type, name] (type)}
					<option value={type}>{name}</option>
				{/each}
			</select>
		</label>
		<button class="btn" type="button" onclick={add}>Add</button>
	</div>

	<div class="sliders">
		<Slider label="Wet" bind:value={wet} min={0} max={1} step={0.01} />
		<Slider label="Volume" bind:value={volume} min={0} max={1} step={0.01} />
	</div>
</section>

{#if playing && input}
	<Rack {input} {effects} {wet} {volume} />
{/if}

<h2 id="source">Source</h2>
<p>
	<code>Chain</code> renders the last effect and nests a smaller <code>Chain</code> inside it, down
	to an input node. <code>Rack</code> connects the source to that input by hand, so the source keeps playing
	while the chain around it is rebuilt.
</p>
<CodeBlock code={published(chainSource)} lang="svelte" filename="Chain.svelte" />
<CodeBlock code={published(rackSource)} lang="svelte" filename="Rack.svelte" />
<CodeBlock code={published(delaySource)} lang="svelte" filename="Delay.svelte" />

<style>
	.rack {
		display: grid;
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
		counter-reset: unit;
	}

	.unit {
		display: grid;
		gap: 0.75rem;
		margin: 0;
		padding: 0.75rem 1rem 1rem;
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-bg);
		counter-increment: unit;
	}

	.unit.bypassed .sliders {
		opacity: 0.5;
	}

	.unit__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}

	.unit__head strong::before {
		content: counter(unit) '. ';
		color: var(--color-muted);
		font-weight: 400;
	}

	.unit__actions {
		display: flex;
		gap: 0.35rem;
		margin-left: auto;
	}

	.toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.9rem;
	}

	.toggle input {
		accent-color: var(--color-accent);
	}

	.btn--small {
		min-height: 30px;
		padding: 0 0.6rem;
		font-size: 0.8rem;
	}

	.file {
		font-size: 0.85rem;
	}
</style>
