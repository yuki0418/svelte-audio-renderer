<script lang="ts">
	import { resolve } from '$app/paths';
	import CodeBlock from '../../../docs/CodeBlock.svelte';

	const setContext = `function setAudioContext(create: () => BaseAudioContext): void`;
	const getContext = `function getAudioContext(): BaseAudioContext`;
	const audioNode = `function audioNode<T extends AudioNode>(
	callback: (node: T) => void | (() => void)
): Attachment`;
	const createRoot = `function createRoot(options: { context: BaseAudioContext }): TreeNode`;
	const renderer = `import renderer from 'svelte-audio-renderer';
import { renderer } from 'svelte-audio-renderer';`;
	const types = `import type {
	AudioElements,
	NodeAttributes,
	SourceAttributes,
	ConnectionAttributes,
	ScheduleAttributes,
	TreeNode
} from 'svelte-audio-renderer';`;
</script>

<svelte:head>
	<title>API · svelte-audio-renderer</title>
</svelte:head>

<h1>API</h1>
<p class="lead">
	Everything is exported from <code>svelte-audio-renderer</code>. The rest is plain Web Audio.
</p>

<h2 id="set-audio-context">setAudioContext</h2>
<CodeBlock code={setContext} lang="ts" />
<p>
	Gives the audio components below this component a context. <code>create</code> is called once, by
	the first audio component that needs it, so a page that calls it stays safe to server-render. Call
	it during component initialisation, like <code>setContext</code>.
</p>

<h2 id="get-audio-context">getAudioContext</h2>
<CodeBlock code={getContext} lang="ts" />
<p>
	Returns the context in any component below <code>setAudioContext</code>, creating it on first use.
	It throws if no parent called <code>setAudioContext</code>.
</p>

<h2 id="audio-node">audioNode</h2>
<CodeBlock code={audioNode} lang="ts" />
<p>
	An attachment for <code>{'{@attach}'}</code> that calls <code>callback</code> with the element's
	real <code>AudioNode</code>. A function it returns runs when the element is removed. See
	<a href={resolve('/docs/audio-node')}>Direct node access</a>.
</p>

<h2 id="create-root">createRoot</h2>
<CodeBlock code={createRoot} lang="ts" />
<p>
	A target for <code>mount()</code>, without a page. Its children connect to the context's
	<code>destination</code>. See <a href={resolve('/docs/offline')}>Offline rendering</a>.
</p>

<h2 id="renderer">renderer</h2>
<CodeBlock code={renderer} lang="ts" />
<p>
	The renderer itself, for <code>mount(Component, {'{ renderer, target }'})</code>. It is also the
	default export, which <code>customRenderer="svelte-audio-renderer"</code> uses.
</p>

<h2 id="types">Types</h2>
<CodeBlock code={types} lang="ts" />
<ul>
	<li>
		<code>AudioElements</code>: every tag and its attributes, used by <code>svelte-check</code>.
	</li>
	<li><code>NodeAttributes&lt;T&gt;</code>: the attributes of a node type.</li>
	<li>
		<code>SourceAttributes&lt;T&gt;</code>: a source's attributes, with <code>start</code> and
		<code>stop</code>.
	</li>
	<li>
		<code>ConnectionAttributes</code>: <code>param</code>, <code>output</code> and
		<code>input</code>.
	</li>
	<li><code>ScheduleAttributes</code>: <code>start</code> and <code>stop</code>.</li>
	<li><code>TreeNode</code>: an element in the renderer's tree.</li>
</ul>
