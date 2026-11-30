<svelte:options customRenderer="#lib/renderer.js" />

<script lang="ts">
	import Wrapper from './Wrapper.svelte';
</script>

<Wrapper>
	<constantSource offset={1}></constantSource>
</Wrapper>
