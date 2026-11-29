export class FakeContext {
	readonly destination = { name: 'destination' };
	readonly created: unknown[] = [];
}

export function fakeAudioContext() {
	const fake = new FakeContext();
	return { fake, context: fake as unknown as BaseAudioContext };
}
