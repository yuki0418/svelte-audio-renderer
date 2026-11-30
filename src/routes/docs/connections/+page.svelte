<script lang="ts">
	import { resolve } from '$app/paths';
	import CodeBlock from '../../../docs/CodeBlock.svelte';

	const nesting = `
<!-- osc.connect(filter); filter.connect(gain); gain.connect(destination) -->
<gain gain={0.2}>
	<biquadFilter frequency={800}>
		<oscillator type="sawtooth"></oscillator>
	</biquadFilter>
</gain>`;

	const mix = `
<!-- both oscillators connect to the gain, which sums them -->
<gain gain={0.1}>
	<oscillator frequency={220}></oscillator>
	<oscillator frequency={330}></oscillator>
</gain>`;

	const modulation = `
<oscillator frequency={220}>
	<!-- lfoGain.connect(osc.frequency): vibrato of ±10 Hz at 5 Hz -->
	<gain gain={10} param="frequency">
		<oscillator frequency={5}></oscillator>
	</gain>
</oscillator>`;

	const channels = `
<!-- low.connect(merger, 0, 1) and high.connect(merger, 0, 0): low on the right, high on the left -->
<channelMerger numberOfInputs={2}>
	<oscillator frequency={220} input={1}></oscillator>
	<oscillator frequency={330} input={0}></oscillator>
</channelMerger>`;
</script>

<svelte:head>
	<title>Connections · svelte-audio-renderer</title>
</svelte:head>

<h1>Connections</h1>
<p class="lead">
	Nesting is <code>connect()</code>: every element connects to its parent, and top-level elements
	connect to the context's <code>destination</code>.
</p>

<h2 id="nesting">Nesting</h2>
<p>The signal flows from the inside out, from the source up to the output.</p>
<CodeBlock code={nesting} lang="svelte" />

<h2 id="mixing">Mixing</h2>
<p>Several children of one parent are all connected to it, so their signals add up.</p>
<CodeBlock code={mix} lang="svelte" />

<h2 id="param">Into an AudioParam</h2>
<p>
	<code>param="…"</code> connects the child to one of its parent's AudioParams instead of its input. The
	signal is added to the param's value, which is how LFOs modulate a frequency or a gain.
</p>
<CodeBlock code={modulation} lang="svelte" />

<h2 id="channels">Outputs and inputs</h2>
<p>
	<code>output</code> and <code>input</code> choose which output of the child connects to which
	input of the parent, as the second and third arguments of <code>connect()</code>.
</p>
<CodeBlock code={channels} lang="svelte" />

<h2 id="one-parent">One parent per node</h2>
<p>
	Nesting describes a tree, so a node can't feed two places, such as a splitter whose outputs go to
	different nodes, or a feedback loop. For those, connect by hand with
	<a href={resolve('/docs/audio-node')}>audioNode</a>. The
	<a href={resolve('/examples/echo')}>Echo example</a> wires a feedback loop this way.
</p>
