export function isAudioParam(value: unknown): value is AudioParam {
	return (
		typeof value === 'object' &&
		value !== null &&
		'value' in value &&
		'setValueAtTime' in value &&
		typeof value.setValueAtTime === 'function'
	);
}

export function isSource(node: AudioNode): node is AudioScheduledSourceNode {
	return 'start' in node && typeof node.start === 'function';
}
