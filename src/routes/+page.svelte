<script lang="ts">
	import { resolve } from '$app/paths';
	import CodeBlock from '../docs/CodeBlock.svelte';
	import { scriptEnd } from '../docs/script-end.js';

	const synth = `
<svelte:options customRenderer="svelte-audio-renderer" />

<script lang="ts">
	let { cutoff = 800 } = $props();
${scriptEnd}

<gain gain={0.2}>
	<biquadFilter type="lowpass" frequency={cutoff} Q={4}>
		<oscillator type="sawtooth" frequency={110}></oscillator>
	</biquadFilter>
</gain>`;
</script>

<svelte:head>
	<title>svelte-audio-renderer</title>
</svelte:head>

<h1>svelte-audio-renderer</h1>
<p class="lead">
	A Svelte custom renderer for the Web Audio API. Tags are audio nodes, attributes are their
	properties, and nesting is <code>connect()</code>.
</p>

<CodeBlock code={synth} lang="svelte" filename="Synth.svelte" />

<p>
	Change <code>cutoff</code> and the filter follows. Wrap a node in <code>{'{#if}'}</code> and it starts
	and stops. Reuse a chain as a component like any other.
</p>

<p>
	It is a 1:1 mapping of the Web Audio API and adds no concepts of its own. What you know about Web
	Audio applies here, and every tag and attribute maps back to a Web Audio call.
</p>

<CodeBlock code="pnpm add svelte-audio-renderer" lang="sh" />

<p class="callout">
	Custom renderers are experimental in Svelte (<code>svelte@^5.59</code>), and their API may change
	before the flag is removed.
</p>

<h2 id="features">Features</h2>
<ul>
	<li>
		<strong>Every node.</strong> All the <code>create…()</code> methods of
		<code>BaseAudioContext</code> are elements, including <code>audioWorklet</code>.
	</li>
	<li>
		<strong>Reactive params.</strong> Attributes set AudioParams and properties, and removing one restores
		its default.
	</li>
	<li>
		<strong>Lifecycle built in.</strong> Sources start when they are added and stop when they are removed.
		Every node disconnects on removal.
	</li>
	<li>
		<strong>Modulation.</strong> <code>param="frequency"</code> connects a child into its parent's AudioParam.
	</li>
	<li>
		<strong>Typed.</strong> <code>svelte-check</code> checks every tag and attribute against TypeScript's
		Web Audio types.
	</li>
	<li>
		<strong>SSR safe and offline ready.</strong> Pages render on the server, and the same components
		render into an <code>OfflineAudioContext</code>.
	</li>
</ul>

<h2 id="next">Next steps</h2>
<ul class="cards">
	<li>
		<a href={resolve('/docs/getting-started')}>
			<strong>Getting started</strong>
			<span>Install, turn on custom renderers and play your first sound.</span>
		</a>
	</li>
	<li>
		<a href={resolve('/examples/tone')}>
			<strong>Examples</strong>
			<span>Eight small instruments, each with its source.</span>
		</a>
	</li>
	<li>
		<a href={resolve('/docs/api')}>
			<strong>API reference</strong>
			<span>Every export of the package.</span>
		</a>
	</li>
</ul>
