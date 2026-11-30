<script lang="ts">
	interface Props {
		label: string;
		value: number;
		min: number;
		max: number;
		step?: number;
		unit?: string;
	}

	let { label, value = $bindable(), min, max, step = 1, unit }: Props = $props();
</script>

<label class="slider">
	<span>{label}</span>
	<input type="range" {min} {max} {step} bind:value />
	<output>{value}{unit ? ` ${unit}` : ''}</output>
</label>
