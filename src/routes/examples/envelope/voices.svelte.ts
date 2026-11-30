export interface Voice {
	id: number;
	frequency: number;
	releasedAt?: number;
}

export class Voices {
	list = $state<Voice[]>([]);
	#nextId = 0;
	#context: BaseAudioContext;

	constructor(context: BaseAudioContext) {
		this.#context = context;
	}

	press(frequency: number): number {
		const id = this.#nextId++;
		this.list.push({ id, frequency });
		return id;
	}

	release(id: number, at = this.#context.currentTime) {
		const voice = this.list.find((v) => v.id === id);
		if (voice && voice.releasedAt === undefined) voice.releasedAt = at;
	}

	remove(id: number) {
		this.list = this.list.filter((v) => v.id !== id);
	}
}
