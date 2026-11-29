export const elements: Record<string, (context: BaseAudioContext) => AudioNode> = {
	gain: (context) => context.createGain()
};
