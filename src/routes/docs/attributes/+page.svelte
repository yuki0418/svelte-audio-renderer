<script lang="ts">
	import { resolve } from '$app/paths';
	import CodeBlock from '../../../docs/CodeBlock.svelte';

	const rules = [
		['frequency={440} on an AudioParam', 'node.frequency.value = 440'],
		['type="sine" on a property', "node.type = 'sine'"],
		['removing an attribute', "the param's defaultValue, or the property's original value"],
		['maxDelayTime, feedforward, numberOfInputs, …', 'passed to create…(), read once'],
		['a read-only property such as numberOfInputs on <gain>', 'ignored, and a type error']
	];

	const params = `
<biquadFilter type="lowpass" frequency={cutoff} Q="2"></biquadFilter>`;

	const recreate = `
{#key maxDelayTime}
	<delay {maxDelayTime} delayTime={0.5}></delay>
{/key}`;
</script>

<svelte:head>
	<title>Attributes · svelte-audio-renderer</title>
</svelte:head>

<h1>Attributes</h1>
<p class="lead">
	Attributes set the node's AudioParams and properties, and update when they change.
</p>

<h2 id="rules">Rules</h2>
<table>
	<thead>
		<tr><th scope="col">You write</th><th scope="col">Web Audio does</th></tr>
	</thead>
	<tbody>
		{#each rules as [written, does] (written)}
			<tr><td><code>{written}</code></td><td><code>{does}</code></td></tr>
		{/each}
	</tbody>
</table>

<h2 id="params">AudioParams</h2>
<p>
	An AudioParam attribute sets <code>.value</code>, which changes it instantly, with no smoothing.
	For ramps and automation, use the node directly with
	<a href={resolve('/docs/audio-node')}>audioNode</a>.
</p>
<CodeBlock code={params} lang="svelte" />
<p>
	Number attributes also accept strings, such as <code>Q="2"</code>, because static attributes in
	Svelte are strings.
</p>

<h2 id="defaults">Removing an attribute</h2>
<p>
	When an attribute is removed or set to <code>undefined</code>, the param goes back to its
	<code>defaultValue</code> and the property to the value the node had when it was created.
</p>

<h2 id="creation-options">Creation options</h2>
<p>
	Options that only exist at creation are passed to <code>create…()</code> and read once. Changing
	one later does nothing, as in Web Audio. Wrap the element in <code>{'{#key}'}</code> to recreate it:
</p>
<CodeBlock code={recreate} lang="svelte" />

<h2 id="read-only">Read-only properties</h2>
<p>
	Read-only properties and methods are never assigned. <code>numberOfInputs={'{2}'}</code> on a
	<code>&lt;gain&gt;</code> is ignored at runtime, and it is a type error.
</p>
