<script lang="ts">
	import { resolve } from '$app/paths';
	import CodeBlock from '../../../docs/CodeBlock.svelte';

	const toggle = `
{#if playing}
	<!-- osc.start() when added; osc.stop() and disconnect() when removed -->
	<oscillator frequency={440}></oscillator>
{/if}`;

	const schedule = `
<!-- osc.start(now + 1); osc.stop(now + 2) -->
<oscillator start={now + 1} stop={now + 2} onended={() => (playing = false)}></oscillator>`;

	const voices = `
{#each notes as note (note.id)}
	<Note frequency={note.frequency} onended={() => remove(note.id)} />
{/each}`;
</script>

<svelte:head>
	<title>Sources and events · svelte-audio-renderer</title>
</svelte:head>

<h1>Sources and events</h1>
<p class="lead">
	Sources start when they are added and stop when they are removed. Svelte's control flow is the
	transport.
</p>

<h2 id="lifecycle">Start and stop</h2>
<p>
	<code>oscillator</code>, <code>bufferSource</code> and <code>constantSource</code> call
	<code>start()</code> once they are connected. Removing an element stops sources and disconnects every
	node.
</p>
<CodeBlock code={toggle} lang="svelte" />

<h2 id="scheduling">Scheduling</h2>
<p>
	<code>start={'{time}'}</code> passes a time to <code>start()</code>. <code>stop={'{time}'}</code>
	calls <code>stop(time)</code>, and calls it again when the time changes. Times are in the
	context's
	<code>currentTime</code>.
</p>
<CodeBlock code={schedule} lang="svelte" />

<h2 id="events">Events</h2>
<p>
	<code>on…</code> attributes are added with <code>addEventListener</code>, for example
	<code>onended</code> on a source, or <code>onprocessorerror</code> on an
	<code>audioWorklet</code>.
</p>

<h2 id="voices">Voices</h2>
<p>
	A keyed <code>{'{#each}'}</code> of components is a polyphonic instrument: each note is its own
	voice, and it is removed when it ends. See the
	<a href={resolve('/examples/keyboard')}>Keyboard example</a>.
</p>
<CodeBlock code={voices} lang="svelte" />
