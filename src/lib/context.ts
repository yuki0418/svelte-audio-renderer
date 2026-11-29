import { getContext, setContext } from 'svelte';

type LazyContext = () => BaseAudioContext;

const key = Symbol('svelte-audio-renderer');

export function setAudioContext(create: () => BaseAudioContext) {
	let context: BaseAudioContext | undefined;
	setContext<LazyContext>(key, () => (context ??= create()));
}

export function getAudioContext(): BaseAudioContext {
	const lazyContext = getContext<LazyContext | undefined>(key);
	if (!lazyContext) {
		throw new Error(
			'No AudioContext: call setAudioContext(() => new AudioContext()) in a parent component'
		);
	}
	return lazyContext();
}
