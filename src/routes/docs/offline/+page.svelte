<script lang="ts">
	import { resolve } from '$app/paths';
	import CodeBlock from '../../../docs/CodeBlock.svelte';

	const render = `
import { flushSync, mount, unmount } from 'svelte';
import { createRoot, renderer } from 'svelte-audio-renderer';
import Synth from './Synth.svelte';

const context = new OfflineAudioContext(2, 44100 * 2, 44100);
const app = mount(Synth, { renderer, target: createRoot({ context }) });
flushSync();

const buffer = await context.startRendering();
await unmount(app);`;
</script>

<svelte:head>
	<title>Offline rendering · svelte-audio-renderer</title>
</svelte:head>

<h1>Offline rendering</h1>
<p class="lead">
	Mount audio components without a page with <code>createRoot</code>, for example into an
	<code>OfflineAudioContext</code> to render audio to a buffer.
</p>

<h2 id="mount">Mount into a context</h2>
<p>
	<code>createRoot({'{ context }'})</code> is a mount target. Top-level nodes connect to that
	context's <code>destination</code>.
</p>
<CodeBlock code={render} lang="ts" />
<p>
	<code>startRendering()</code> renders as fast as the CPU allows. The
	<a href={resolve('/examples/offline')}>Offline render example</a> renders a chord and plays the buffer
	back.
</p>

<h2 id="node">In Node and in tests</h2>
<p>
	With a Web Audio implementation for Node, such as
	<a href="https://github.com/ircam-ismm/node-web-audio-api" rel="noreferrer">
		node-web-audio-api
	</a>:
</p>
<ul>
	<li>Add the <code>svelte-custom-renderer</code> resolve condition.</li>
	<li>Compile components for the client, not for SSR.</li>
	<li>
		For <code>&lt;audioWorklet&gt;</code>, put <code>AudioWorkletNode</code> on
		<code>globalThis</code>, as browsers do.
	</li>
</ul>
