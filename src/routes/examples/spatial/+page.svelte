<script lang="ts">
	import { untrack } from 'svelte';
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { published } from '../../../docs/published.js';
	import Slider from '../../../docs/Slider.svelte';
	import SpeakerIcon from '../../../docs/SpeakerIcon.svelte';
	import type { SoundSource } from './sounds.js';
	import Space from './Space.svelte';
	import spaceSource from './Space.svelte?raw';

	const roomSize = 10;
	const keyStep = 0.5;

	let sources = $state<SoundSource[]>([
		{ id: 0, name: 'Plucks', kind: 'plucks', x: -4, z: -4, on: true },
		{ id: 1, name: 'Hum', kind: 'hum', x: 5, z: -2, on: true },
		{ id: 2, name: 'Ticks', kind: 'ticks', x: 0, z: 5, on: true }
	]);
	let playing = $state(false);
	let orbiting = $state(false);
	let panningModel = $state<PanningModelType>('HRTF');
	let distanceModel = $state<DistanceModelType>('inverse');
	let rolloff = $state(1);
	let volume = $state(0.6);
	let room = $state<SVGSVGElement>();
	let dragging = $state<number>();

	function clamp(value: number): number {
		return Math.max(-roomSize, Math.min(roomSize, Math.round(value * 10) / 10));
	}

	function moveTo(source: SoundSource, x: number, z: number) {
		source.x = clamp(x);
		source.z = clamp(z);
	}

	function describe(source: SoundSource): string {
		return `${source.name}, ${source.x.toFixed(1)} m across and ${source.z.toFixed(1)} m ahead or behind. Arrow keys move it.`;
	}

	function startDrag(event: PointerEvent, source: SoundSource) {
		(event.currentTarget as Element).setPointerCapture(event.pointerId);
		dragging = source.id;
	}

	function drag(event: PointerEvent) {
		const source = sources.find((candidate) => candidate.id === dragging);
		const matrix = room?.getScreenCTM()?.inverse();
		if (!source || !matrix) return;
		const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
		moveTo(source, point.x, point.y);
	}

	function endDrag() {
		dragging = undefined;
	}

	function nudge(event: KeyboardEvent, source: SoundSource) {
		const moves: Record<string, [number, number]> = {
			ArrowLeft: [-keyStep, 0],
			ArrowRight: [keyStep, 0],
			ArrowUp: [0, -keyStep],
			ArrowDown: [0, keyStep]
		};
		const move = moves[event.key];
		if (!move) return;
		event.preventDefault();
		moveTo(source, source.x + move[0], source.z + move[1]);
	}

	// the first source circles the listener at its current distance
	$effect(() => {
		if (!orbiting) return;
		const source = sources[0];
		// read the starting point without tracking it, or every frame's move would restart the orbit
		const { radius, start } = untrack(() => ({
			radius: Math.max(2, Math.hypot(source.x, source.z)),
			start: Math.atan2(source.x, -source.z)
		}));
		let angle = start;
		let last = performance.now();
		let frame = requestAnimationFrame(function step(now) {
			angle += ((now - last) / 1000) * 0.8;
			last = now;
			source.x = radius * Math.sin(angle);
			source.z = -radius * Math.cos(angle);
			frame = requestAnimationFrame(step);
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

<svelte:head>
	<title>Spatial audio · svelte-audio-renderer</title>
</svelte:head>

<h1>Spatial audio</h1>
<p class="lead">
	Three sounds in a room, each in its own <code>panner</code>. Drag them around the listener, or
	focus one and use the arrow keys. Their positions are AudioParam attributes, so the sound moves as
	you drag. Use headphones to hear the HRTF model place sounds behind you.
</p>

<section class="demo" aria-label="Demo">
	<div class="demo__row">
		<button class="btn btn--primary" type="button" onclick={() => (playing = !playing)}>
			<SpeakerIcon off={playing} />
			{playing ? 'Stop' : 'Play'}
		</button>
		<label class="select">
			Panning
			<select bind:value={panningModel}>
				<option value="HRTF">HRTF</option>
				<option value="equalpower">Equal power</option>
			</select>
		</label>
		<label class="select">
			Distance
			<select bind:value={distanceModel}>
				<option value="inverse">Inverse</option>
				<option value="linear">Linear</option>
				<option value="exponential">Exponential</option>
			</select>
		</label>
		<label class="toggle">
			<input type="checkbox" bind:checked={orbiting} />
			Orbit {sources[0].name}
		</label>
	</div>

	<svg
		bind:this={room}
		class="room"
		viewBox="{-roomSize} {-roomSize} {roomSize * 2} {roomSize * 2}"
		role="application"
		aria-label="The room, seen from above. The listener is in the middle, facing up."
		onpointermove={drag}
		onpointerup={endDrag}
		onpointercancel={endDrag}
	>
		{#each [2, 5, 8] as radius (radius)}
			<circle class="ring" r={radius} />
		{/each}
		<path class="listener" d="M 0 -0.9 L 0.6 0.5 L -0.6 0.5 Z" />

		{#each sources as source (source.id)}
			<g
				class="source"
				class:off={!source.on}
				class:dragging={dragging === source.id}
				transform="translate({source.x} {source.z})"
				role="button"
				tabindex="0"
				aria-label={describe(source)}
				onpointerdown={(event) => startDrag(event, source)}
				onkeydown={(event) => nudge(event, source)}
			>
				<circle r="0.9" />
				<text y="2">{source.name}</text>
			</g>
		{/each}
	</svg>

	<div class="demo__row">
		{#each sources as source (source.id)}
			<label class="toggle">
				<input type="checkbox" bind:checked={source.on} />
				{source.name}
			</label>
		{/each}
	</div>

	<div class="sliders">
		<Slider label="Rolloff" bind:value={rolloff} min={0} max={4} step={0.1} />
		<Slider label="Volume" bind:value={volume} min={0} max={1} step={0.01} />
	</div>
</section>

{#if playing}
	<Space {sources} {panningModel} {distanceModel} {rolloff} {volume} />
{/if}

<h2 id="source">Source</h2>
<p>
	The room is plain SVG state. Each source's <code>positionX</code> and <code>positionZ</code> are bound
	to its panner, and switching a source off removes its panner and stops its sound.
</p>
<CodeBlock code={published(spaceSource)} lang="svelte" filename="Space.svelte" />

<style>
	.room {
		display: block;
		width: min(100%, 28rem);
		margin: 0 auto;
		aspect-ratio: 1;
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-bg);
		touch-action: none;
	}

	.ring {
		fill: none;
		stroke: var(--color-border);
		stroke-width: 0.06;
	}

	.listener {
		fill: var(--color-text);
	}

	.source {
		cursor: grab;
		outline: none;
	}

	.source circle {
		fill: var(--color-accent);
		stroke: var(--color-bg);
		stroke-width: 0.15;
	}

	.source.dragging {
		cursor: grabbing;
	}

	.source:focus-visible circle {
		stroke: var(--color-text);
		stroke-width: 0.25;
	}

	.source.off circle {
		fill: var(--color-muted);
		opacity: 0.5;
	}

	.source text {
		fill: var(--color-text);
		font-size: 0.9px;
		text-anchor: middle;
		user-select: none;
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
</style>
