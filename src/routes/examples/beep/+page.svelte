<script lang="ts">
	import { onDestroy } from 'svelte';

	let ctx: AudioContext | null = null;
	let current: OscillatorNode | null = null;

	async function play() {
		ctx ??= new AudioContext();

		await ctx.resume();

		const osc = ctx.createOscillator();
		const gain = ctx.createGain();

		osc.type = 'square';
		osc.frequency.value = 220;
		gain.gain.value = 0.2;

		osc.connect(gain).connect(ctx.destination);

		osc.start();
		osc.stop(ctx.currentTime + 0.5);

		current = osc;
		osc.onended = () => {
			osc.disconnect();
			gain.disconnect();
			if (current === osc) current = null;
		};
	}

	function stop() {
		current?.stop();
	}

	onDestroy(() => {
		void ctx?.close();
	});
</script>

<h1>Beep</h1>
<button onclick={play}>Play</button>
<button onclick={stop}>Stop</button>
