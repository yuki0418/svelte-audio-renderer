export function isAudioParam(value: unknown): value is AudioParam {
	return (
		typeof value === 'object' &&
		value !== null &&
		'value' in value &&
		'setValueAtTime' in value &&
		typeof value.setValueAtTime === 'function'
	);
}
