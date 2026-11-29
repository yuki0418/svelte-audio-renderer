class Half extends AudioWorkletProcessor {
	static get parameterDescriptors() {
		return [{ name: 'amount', defaultValue: 0.5 }];
	}

	process(inputs, outputs, parameters) {
		const [input] = inputs;
		const [output] = outputs;
		for (let channel = 0; channel < output.length; channel++) {
			for (let i = 0; i < output[channel].length; i++) {
				const amount = parameters.amount[i] ?? parameters.amount[0];
				output[channel][i] = (input[channel]?.[i] ?? 0) * amount;
			}
		}
		return true;
	}
}

registerProcessor('half', Half);
