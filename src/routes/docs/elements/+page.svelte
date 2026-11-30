<script lang="ts">
	import CodeBlock from '../../../docs/CodeBlock.svelte';

	const groups = [
		[
			'Sources',
			['oscillator', 'bufferSource', 'constantSource', 'mediaElementSource*', 'mediaStreamSource*']
		],
		[
			'Effects',
			[
				'gain',
				'biquadFilter',
				'iirFilter',
				'delay',
				'dynamicsCompressor',
				'waveShaper',
				'convolver',
				'stereoPanner',
				'panner'
			]
		],
		['Analysis', ['analyser']],
		['Channels', ['channelSplitter', 'channelMerger']],
		['Output', ['mediaStreamDestination*']],
		['Custom', ['audioWorklet']]
	] as const;

	const example = `
<!-- context.createDelay(2), then delay.delayTime.value = 0.3 -->
<delay maxDelayTime={2} delayTime={0.3}></delay>`;
</script>

<svelte:head>
	<title>Elements · svelte-audio-renderer</title>
</svelte:head>

<h1>Elements</h1>
<p class="lead">
	Each tag is a <code>create…()</code> method of <code>BaseAudioContext</code>, without the
	“create”.
</p>

<h2 id="tags">Tags</h2>
<table>
	<thead>
		<tr><th scope="col">Group</th><th scope="col">Tags</th></tr>
	</thead>
	<tbody>
		{#each groups as [group, tags] (group)}
			<tr>
				<td>{group}</td>
				<td>
					{#each tags as tag, i (tag)}{i > 0 ? ', ' : ''}<code>{tag}</code>{/each}
				</td>
			</tr>
		{/each}
	</tbody>
</table>
<p>
	* Only on a live <code>AudioContext</code>, not an <code>OfflineAudioContext</code>.
</p>

<h2 id="creation">When a node is created</h2>
<p>
	An element is created with the options it has when it first renders: creation options such as
	<code>maxDelayTime</code>, <code>feedforward</code> or <code>numberOfInputs</code> are passed to
	<code>create…()</code>. Every other attribute is then set on the node.
</p>
<CodeBlock code={example} lang="svelte" />
<p>
	Nodes are created once their element is inside a tree that has an <code>AudioContext</code>, and
	the whole subtree is connected before it starts playing.
</p>
