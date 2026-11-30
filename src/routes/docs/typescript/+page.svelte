<script lang="ts">
	import CodeBlock from '../../../docs/CodeBlock.svelte';

	const error = `
<oscillator type="sin"></oscillator>
<!-- Type '"sin"' is not assignable to type 'OscillatorType'. Did you mean '"sine"'? -->`;

	const reference = `/// <reference types="svelte-audio-renderer" />`;
</script>

<svelte:head>
	<title>TypeScript · svelte-audio-renderer</title>
</svelte:head>

<h1>TypeScript</h1>
<p class="lead">
	<code>svelte-check</code> checks every tag and attribute. The types are generated from TypeScript's
	built-in Web Audio types.
</p>

<h2 id="checks">What is checked</h2>
<ul>
	<li>Tag names, and attribute values against each node's types.</li>
	<li>AudioParams take numbers, or number strings.</li>
	<li>Read-only properties and methods are not attributes.</li>
	<li>Required creation options, such as <code>feedforward</code> on <code>iirFilter</code>.</li>
</ul>
<CodeBlock code={error} lang="svelte" />

<h2 id="loading">Loading the types</h2>
<p>
	The types load as soon as any file in your project imports <code>svelte-audio-renderer</code>. If
	your audio components don't import anything from the package, add a reference:
</p>
<CodeBlock code={reference} lang="ts" filename="src/app.d.ts" />

<h2 id="eslint">ESLint</h2>
<p>
	ESLint doesn't see these types, so typed lint rules treat <code>{'{@attach (el) => …}'}</code> and
	event parameters in markup as <code>any</code>. Define those functions in the script, with types.
</p>
