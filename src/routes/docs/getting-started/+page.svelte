<script lang="ts">
	import { resolve } from '$app/paths';
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { scriptEnd } from '../../../docs/script-end.js';

	const install = `
pnpm add svelte-audio-renderer
# or
bun add svelte-audio-renderer`;

	const config = `
export default {
	compilerOptions: {
		experimental: { customRenderer: true }
	}
};`;

	const synth = `
<svelte:options customRenderer="svelte-audio-renderer" />

<script lang="ts">
	interface Props {
		frequency?: number;
		cutoff?: number;
	}

	let { frequency = 220, cutoff = 800 }: Props = $props();
${scriptEnd}

<gain gain={0.2}>
	<biquadFilter type="lowpass" frequency={cutoff} Q={4}>
		<oscillator type="sawtooth" {frequency}></oscillator>
	</biquadFilter>
</gain>`;

	const page = `
<script lang="ts">
	import { setAudioContext } from 'svelte-audio-renderer';
	import Synth from './Synth.svelte';

	let context: AudioContext | undefined;
	let playing = $state(false);
	let cutoff = $state(800);

	setAudioContext(() => (context ??= new AudioContext()));

	function toggle() {
		context ??= new AudioContext();
		void context.resume();
		playing = !playing;
	}
${scriptEnd}

<button onclick={toggle}>{playing ? 'Stop' : 'Play'}</button>
<input type="range" min="200" max="4000" bind:value={cutoff} />

{#if playing}
	<Synth {cutoff} />
{/if}`;
</script>

<svelte:head>
	<title>Getting started · svelte-audio-renderer</title>
</svelte:head>

<h1>Getting started</h1>
<p class="lead">Install the package, turn on custom renderers and play a sound.</p>

<h2 id="install">Install</h2>
<p>It requires <code>svelte@^5.59</code>.</p>
<CodeBlock code={install} lang="sh" />

<h2 id="config">Turn on custom renderers</h2>
<p>Custom renderers are behind an experimental flag in the Svelte compiler options.</p>
<CodeBlock code={config} lang="js" filename="svelte.config.js" />

<h2 id="component">Write an audio component</h2>
<p>
	An audio component opts in to the renderer with <code>&lt;svelte:options&gt;</code>. Its markup is
	the audio graph: children connect to their parent, and the top-level nodes connect to the
	context's <code>destination</code>.
</p>
<CodeBlock code={synth} lang="svelte" filename="Synth.svelte" />

<h2 id="page">Use it in a page</h2>
<p>
	A normal page provides the <code>AudioContext</code> with <code>setAudioContext</code>, then
	renders audio components like any other component.
</p>
<CodeBlock code={page} lang="svelte" filename="+page.svelte" />

<h3 id="autoplay">Browsers start audio suspended</h3>
<p>
	A new <code>AudioContext</code> stays suspended until the user interacts with the page. Call
	<code>resume()</code> from a click or key press, as <code>toggle</code> does above.
</p>

<h3 id="ssr">Server-side rendering</h3>
<p>
	<code>setAudioContext</code> takes a function, and the first audio component calls it. Audio
	components render nothing during SSR, so <code>AudioContext</code>, which does not exist on the
	server, is never created there. You don't need <code>ssr = false</code>.
</p>

<h2 id="next">Next</h2>
<p>
	Read how <a href={resolve('/docs/elements')}>elements</a> and
	<a href={resolve('/docs/attributes')}>attributes</a> map to Web Audio, or open the
	<a href={resolve('/examples/tone')}>examples</a>.
</p>
