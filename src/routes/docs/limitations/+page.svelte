<script lang="ts">
	import { resolve } from '$app/paths';
</script>

<svelte:head>
	<title>Limitations · svelte-audio-renderer</title>
</svelte:head>

<h1>Limitations</h1>
<p class="lead">What the renderer doesn't do, and what to use instead.</p>

<h2 id="one-parent">One parent per node</h2>
<p>
	Nesting describes a tree, so one node can't feed two places, for example a splitter's outputs
	going to different nodes. Use <a href={resolve('/docs/audio-node')}>audioNode</a> and call
	<code>connect()</code> yourself for fan-out and feedback.
</p>

<h2 id="ssr">Nothing renders during SSR</h2>
<p>
	Custom-renderer components render nothing on the server. They start in the browser after the page
	loads.
</p>

<h2 id="creation-options">Creation options are read once</h2>
<p>
	Changing a creation option after the node exists does nothing, as in Web Audio. Wrap the element
	in <code>{'{#key value}'}</code> to recreate it.
</p>

<h2 id="experimental">Custom renderers are experimental</h2>
<p>
	The custom renderer API in Svelte is behind a flag, and it may change before the flag is removed.
</p>
