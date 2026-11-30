// runs on the audio thread: fills every output sample with white noise, scaled by the "amount" AudioParam
class NoiseProcessor extends AudioWorkletProcessor {
	static get parameterDescriptors() {
		return [{ name: 'amount', defaultValue: 1, minValue: 0, maxValue: 1 }];
	}

	process(_inputs, outputs, parameters) {
		const amount = parameters.amount;
		for (const channel of outputs[0]) {
			for (let i = 0; i < channel.length; i++) {
				channel[i] = (Math.random() * 2 - 1) * (amount[i] ?? amount[0]);
			}
		}
		return true;
	}
}

registerProcessor('noise', NoiseProcessor);
