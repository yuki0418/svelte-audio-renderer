<script lang="ts">
	import { resolve } from '$app/paths';
	import CodeBlock from '../../../docs/CodeBlock.svelte';
	import { scriptEnd } from '../../../docs/script-end.js';

	const processor = `
class NoiseProcessor extends AudioWorkletProcessor {
	static get parameterDescriptors() {
		return [{ name: 'amount', defaultValue: 1, minValue: 0, maxValue: 1 }];
	}

	process(_inputs, outputs, parameters) {
		const amount = parameters.amount;
		for (const channel of outputs[0]) {
			for (let i = 0; i < channel.length; i++) {
				channel[i] = (Math.random() * 2 - 1) * (amount[i] ?? amount[0]);
			}
		}
		return true;
	}
}

registerProcessor('noise', NoiseProcessor);`;

	const component = `
<script lang="ts">
	import { getAudioContext } from 'svelte-audio-renderer';

	const loading = getAudioContext().audioWorklet.addModule('/noise-processor.js');
${scriptEnd}

{#await loading then}
	<gain gain={0.1}>
		<audioWorklet name="noise" numberOfInputs={0} amount={0.5}></audioWorklet>
	</gain>
{/await}`;
</script>

<svelte:head>
	<title>Audio worklets · svelte-audio-renderer</title>
</svelte:head>

<h1>Audio worklets</h1>
<p class="lead">
	<code>&lt;audioWorklet&gt;</code> creates an <code>AudioWorkletNode</code> for a processor you registered.
</p>

<h2 id="processor">Write a processor</h2>
<p>The processor runs on the audio thread, in a module of its own.</p>
<CodeBlock code={processor} lang="js" filename="static/noise-processor.js" />

<h2 id="load">Load it, then render the node</h2>
<p>
	Load the module with <code>audioWorklet.addModule()</code> before the element renders, then use
	the name you passed to <code>registerProcessor()</code>.
</p>
<CodeBlock code={component} lang="svelte" />

<h2 id="attributes">Attributes</h2>
<ul>
	<li>
		<code>name</code> is the processor's name. It is required.
	</li>
	<li>
		Custom AudioParams from <code>parameterDescriptors</code>, such as <code>amount</code>, work
		like built-in ones.
	</li>
	<li>
		<code>numberOfInputs</code>, <code>numberOfOutputs</code>, <code>outputChannelCount</code>,
		<code>parameterData</code> and <code>processorOptions</code> are creation options.
	</li>
</ul>
<p>
	The <a href={resolve('/examples/worklet')}>Noise worklet example</a> runs this processor.
</p>
