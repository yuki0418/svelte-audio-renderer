// the examples import the package through this repo's #lib paths; readers see the published name
export function published(source: string): string {
	return source.replaceAll(/#lib\/(index|renderer)\.js/g, 'svelte-audio-renderer');
}
