# svelte-audio-renderer

[![npm](https://img.shields.io/npm/v/svelte-audio-renderer)](https://www.npmjs.com/package/svelte-audio-renderer)

A [Svelte custom renderer](https://svelte.dev/docs/svelte/custom-renderers) for the [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API). Write audio graphs as Svelte components: tags are audio nodes, attributes are their properties, nesting is `connect()`.

**[Documentation and live examples](https://yuki0418.github.io/svelte-audio-renderer/)**

```svelte
<gain gain={0.2}>
	<biquadFilter type="lowpass" frequency={cutoff}>
		<oscillator type="sawtooth" frequency={110}></oscillator>
	</biquadFilter>
</gain>
```

Change `cutoff` and the filter follows. Wrap a node in `{#if}` and it starts and stops. Reuse a chain as a component like any other.

The renderer is a faithful 1:1 mapping of the Web Audio API. It adds no concepts of its own, so everything you know about Web Audio applies, and everything here maps back to a Web Audio call.

> [!WARNING]
> Custom renderers are experimental in Svelte, and their API may change before the flag is removed.

## Install

```sh
pnpm add svelte-audio-renderer
# or
bun add svelte-audio-renderer
```

It requires `svelte@^5.59`. Then turn on custom renderers in your Svelte compiler options, for example in `svelte.config.js`:

```js
export default {
	compilerOptions: {
		experimental: { customRenderer: true }
	}
};
```

## Quick start

An audio component opts in to the renderer with `<svelte:options>`:

```svelte
<!-- Synth.svelte -->
<svelte:options customRenderer="svelte-audio-renderer" />

<script lang="ts">
	import { audioNode } from 'svelte-audio-renderer';

	let { frequency = 220, cutoff = 800 }: { frequency?: number; cutoff?: number } = $props();

	const fadeIn = audioNode((gain: GainNode) => {
		const now = gain.context.currentTime;
		gain.gain.setValueAtTime(0, now);
		gain.gain.linearRampToValueAtTime(0.2, now + 0.5);
	});
</script>

<gain {@attach fadeIn}>
	<biquadFilter type="lowpass" frequency={cutoff} Q={4}>
		<!-- an LFO wobbling the filter's frequency by ±300 Hz -->
		<gain gain={300} param="frequency">
			<oscillator frequency={3}></oscillator>
		</gain>
		<oscillator type="sawtooth" {frequency}></oscillator>
	</biquadFilter>
</gain>
```

Use it in a normal page, which provides the `AudioContext`:

```svelte
<!-- +page.svelte -->
<script lang="ts">
	import { setAudioContext } from 'svelte-audio-renderer';
	import Synth from './Synth.svelte';

	let context: AudioContext | undefined;
	let playing = $state(false);
	let cutoff = $state(800);

	setAudioContext(() => (context ??= new AudioContext()));

	function toggle() {
		context ??= new AudioContext();
		void context.resume(); // browsers only allow audio after a user gesture
		playing = !playing;
	}
</script>

<button onclick={toggle}>{playing ? 'Stop' : 'Play'}</button>
<input type="range" min="200" max="4000" bind:value={cutoff} />

{#if playing}
	<Synth {cutoff} />
{/if}
```

`setAudioContext` takes a function, and the first audio component calls it. That makes the page safe to server-render: audio components render nothing during SSR, so `AudioContext`, which doesn't exist on the server, is never created there. No `ssr = false` is needed.

## How it maps to Web Audio

### Elements

Each tag is the `create…` method of `BaseAudioContext` without the "create":

| Group    | Tags                                                                                                                    |
| -------- | ----------------------------------------------------------------------------------------------------------------------- |
| Sources  | `oscillator`, `bufferSource`, `constantSource`, `mediaElementSource`\*, `mediaStreamSource`\*                           |
| Effects  | `gain`, `biquadFilter`, `iirFilter`, `delay`, `dynamicsCompressor`, `waveShaper`, `convolver`, `stereoPanner`, `panner` |
| Analysis | `analyser`                                                                                                              |
| Channels | `channelSplitter`, `channelMerger`                                                                                      |
| Output   | `mediaStreamDestination`\*                                                                                              |
| Custom   | `audioWorklet`                                                                                                          |

\* Only on a live `AudioContext`, not an `OfflineAudioContext`.

### Rules

| You write                                          | Web Audio does                                                                    |
| -------------------------------------------------- | --------------------------------------------------------------------------------- |
| `<gain>` inside `<biquadFilter>`                   | `gain.connect(filter)`                                                            |
| `frequency={440}` on an AudioParam                 | `node.frequency.value = 440` (instant, no smoothing)                              |
| `type="sine"` on a property                        | `node.type = 'sine'`                                                              |
| removing an attribute                              | back to the default: the param's `defaultValue`, or the property's original value |
| `param="frequency"`                                | `child.connect(parent.frequency)`: modulation                                     |
| `output={1}` / `input={1}`                         | `child.connect(parent, 1, 1)`                                                     |
| a source being added                               | `source.start()`, or `start(time)` with `start={time}`                            |
| `stop={time}`                                      | `source.stop(time)`, rescheduled when it changes                                  |
| `onended={handler}`                                | `node.addEventListener('ended', handler)`                                         |
| removing an element                                | sources `stop()`, every node `disconnect()`s                                      |
| `maxDelayTime`, `feedforward`, `numberOfInputs`, … | creation options, passed to `create…()`, read once                                |

Number attributes also accept strings (`Q="2"`), because static attributes in Svelte are strings.

Read-only properties and methods are never assigned. `numberOfInputs={2}` on a `<gain>` is ignored at runtime, and it's a type error.

### Direct access with `audioNode`

Anything that isn't a value, such as automation, reading an analyser or `setPeriodicWave`, uses the real node:

```svelte
<script lang="ts">
	import { audioNode } from 'svelte-audio-renderer';

	const pluck = audioNode((gain: GainNode) => {
		const now = gain.context.currentTime;
		gain.gain.setValueAtTime(1, now);
		gain.gain.setTargetAtTime(0, now, 0.1);
	});
</script>

<gain {@attach pluck}>…</gain>
```

The callback runs once the node exists. A function it returns runs when the element is removed.

### Audio worklets

Load the module first, then use the name you passed to `registerProcessor()`. Custom AudioParams work like built-in ones:

```svelte
<script lang="ts">
	import { getAudioContext } from 'svelte-audio-renderer';

	const context = getAudioContext();
</script>

{#await context.audioWorklet.addModule('/noise.js') then}
	<audioWorklet name="noise" amount={0.5} processorOptions={{ seed: 1 }}></audioWorklet>
{/await}
```

## Types

Tags and attributes are type-checked by `svelte-check`. The types are generated from TypeScript's built-in Web Audio types:

```svelte
<oscillator type="sin"></oscillator>
<!-- Type '"sin"' is not assignable to type 'OscillatorType'. Did you mean '"sine"'? -->
```

The types load as soon as any file in your project imports `svelte-audio-renderer`. If your audio components don't import anything from the package, add a reference to `src/app.d.ts`:

```ts
/// <reference types="svelte-audio-renderer" />
```

ESLint doesn't see these types, so typed lint rules treat `{@attach (el) => …}` and event parameters in markup as `any`.

## Without a page: `createRoot` and `mount`

Mount audio components directly, for example into an `OfflineAudioContext` to render audio to a buffer:

```ts
import { mount } from 'svelte';
import { createRoot, renderer } from 'svelte-audio-renderer';
import Synth from './Synth.svelte';

const context = new OfflineAudioContext(2, 44100 * 2, 44100);
mount(Synth, { renderer, target: createRoot({ context }) });
const buffer = await context.startRendering();
```

In Node, for example with [node-web-audio-api](https://github.com/ircam-ismm/node-web-audio-api) in tests:

- Add the `svelte-custom-renderer` resolve condition.
- Compile components for the client, not for SSR.
- For `<audioWorklet>`, put `AudioWorkletNode` on `globalThis`, as browsers do.

## Limitations

- **One parent per node.** Nesting describes a tree, so one node can't feed two places, for example a splitter's outputs going to different nodes. Use `audioNode()` and call `connect()` yourself for fan-out.
- **Custom-renderer components render nothing during SSR.** They start in the browser after the page loads.
- **Changing a creation option after creation does nothing**, as in Web Audio. Wrap the element in `{#key value}` to recreate it.

## Development

```sh
bun install
bun run dev     # the docs site and examples in src/routes
bun run test    # Vitest, on node-web-audio-api, with real rendered samples
bun run check   # svelte-check, including the type tests in tests/types
bun run lint
bun run prepack # build dist/ with svelte-package and check it with publint
```

## License

MIT
