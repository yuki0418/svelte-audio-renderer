<script lang="ts">
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { scriptEnd } from '../../../docs/script-end.js';

	const pluck = `
<script lang="ts">
	import { audioNode } from 'svelte-audio-renderer';

	const pluck = audioNode((gain: GainNode) => {
		const now = gain.context.currentTime;
		gain.gain.setValueAtTime(1, now);
		gain.gain.setTargetAtTime(0, now, 0.1);
	});
${scriptEnd}

<gain {@attach pluck}>
	<oscillator type="triangle" frequency={330}></oscillator>
</gain>`;

	const cleanup = `
const watch = audioNode((analyser: AnalyserNode) => {
	const samples = new Float32Array(analyser.fftSize);
	let frame = requestAnimationFrame(function read() {
		analyser.getFloatTimeDomainData(samples);
		frame = requestAnimationFrame(read);
	});
	return () => cancelAnimationFrame(frame);
});`;

	const context = `
<script lang="ts">
	import { getAudioContext } from 'svelte-audio-renderer';

	const context = getAudioContext();
${scriptEnd}`;
</script>

<svelte:head>
	<title>Direct node access · svelte-audio-renderer</title>
</svelte:head>

<h1>Direct node access</h1>
<p class="lead">
	Anything that isn't a value, such as automation, reading an analyser or
	<code>setPeriodicWave</code>, uses the real node.
</p>

<h2 id="audio-node">audioNode</h2>
<p>
	<code>audioNode</code> makes an attachment for <code>{'{@attach}'}</code>. Its callback receives
	the element's <code>AudioNode</code> once it exists.
</p>
<CodeBlock code={pluck} lang="svelte" filename="Pluck.svelte" />

<h2 id="cleanup">Cleanup</h2>
<p>A function returned from the callback runs when the element is removed.</p>
<CodeBlock code={cleanup} lang="ts" />

<h2 id="context">The AudioContext</h2>
<p>
	<code>getAudioContext()</code> returns the context in any component under
	<code>setAudioContext</code>, for example to read <code>currentTime</code> or to decode audio data.
</p>
<CodeBlock code={context} lang="svelte" />
