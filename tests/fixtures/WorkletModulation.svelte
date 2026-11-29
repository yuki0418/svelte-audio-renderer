<svelte:options customRenderer="#lib/renderer.js" />

<audioWorklet name="half" amount={0}>
	<constantSource offset={0.5}></constantSource>
	<constantSource offset={0.25} param="amount"></constantSource>
</audioWorklet>
