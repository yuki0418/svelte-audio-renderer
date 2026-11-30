export type Instrument = 'kick' | 'snare' | 'hihat';

export interface Hit {
	id: number;
	instrument: Instrument;
	time: number;
}

interface ScheduledStep {
	step: number;
	time: number;
}

export const instruments: Instrument[] = ['hihat', 'snare', 'kick'];
export const stepCount = 16;

// how far ahead hits are scheduled, and how often the scheduler wakes up to look
const lookahead = 0.1;
const wakeInterval = 25;

function pattern(hits: number[]): boolean[] {
	return Array.from({ length: stepCount }, (_, step) => hits.includes(step));
}

export class Sequencer {
	tempo = $state(110);
	playing = $state(false);
	hits = $state<Hit[]>([]);
	currentStep = $state<number>();
	pattern = $state<Record<Instrument, boolean[]>>({
		hihat: pattern([0, 2, 4, 6, 8, 10, 12, 14]),
		snare: pattern([4, 12]),
		kick: pattern([0, 6, 8, 11])
	});

	#context: BaseAudioContext;
	#timer: ReturnType<typeof setInterval> | undefined;
	#frame = 0;
	#nextStep = 0;
	#nextTime = 0;
	#nextId = 0;
	#scheduled: ScheduledStep[] = [];

	constructor(context: BaseAudioContext) {
		this.#context = context;
	}

	start() {
		if (this.playing) return;
		this.playing = true;
		this.#nextStep = 0;
		this.#nextTime = this.#context.currentTime + 0.05;
		this.#schedule();
		this.#timer = setInterval(() => this.#schedule(), wakeInterval);
		this.#frame = requestAnimationFrame(this.#follow);
	}

	stop() {
		clearInterval(this.#timer);
		cancelAnimationFrame(this.#frame);
		this.playing = false;
		this.hits = [];
		this.currentStep = undefined;
		this.#scheduled = [];
	}

	toggle(instrument: Instrument, step: number) {
		this.pattern[instrument][step] = !this.pattern[instrument][step];
	}

	remove(id: number) {
		this.hits = this.hits.filter((hit) => hit.id !== id);
	}

	// a JavaScript timer is too jittery to play notes on, so it only schedules them on the audio clock
	#schedule() {
		while (this.#nextTime < this.#context.currentTime + lookahead) {
			for (const instrument of instruments) {
				if (this.pattern[instrument][this.#nextStep]) {
					this.hits.push({ id: this.#nextId++, instrument, time: this.#nextTime });
				}
			}
			this.#scheduled.push({ step: this.#nextStep, time: this.#nextTime });
			this.#nextTime += 60 / this.tempo / 4;
			this.#nextStep = (this.#nextStep + 1) % stepCount;
		}
	}

	// the highlighted step follows what is heard, not what has been scheduled
	#follow = () => {
		while (this.#scheduled.length > 0 && this.#scheduled[0].time <= this.#context.currentTime) {
			this.currentStep = this.#scheduled.shift()?.step;
		}
		this.#frame = requestAnimationFrame(this.#follow);
	};
}
