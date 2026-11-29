import { vi } from 'vitest';
import { AudioNode, OfflineAudioContext } from 'node-web-audio-api';

/** A real Web Audio context for tests (node-web-audio-api), rendering 1 s of mono audio offline. */
export function testContext(): BaseAudioContext {
	return new OfflineAudioContext(1, 44100, 44100);
}

/**
 * Web Audio has no way to list connections, so record every `connect()` call instead.
 * Start watching before mounting; call `stop()` (or vi.restoreAllMocks()) afterwards.
 */
export function watchConnections() {
	const spy = vi.spyOn(AudioNode.prototype, 'connect');
	return {
		/** Was `from` connected to `to`? */
		isConnected(from: unknown, to: unknown) {
			return spy.mock.calls.some((args, i) => spy.mock.contexts[i] === from && args[0] === to);
		},
		stop: () => spy.mockRestore()
	};
}
