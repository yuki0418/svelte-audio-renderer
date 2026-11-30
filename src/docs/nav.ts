import type { RouteId } from '$app/types';

export interface NavPage {
	href: RouteId;
	title: string;
}

export interface NavSection {
	title: string;
	pages: NavPage[];
}

export const repository = 'https://github.com/yuki0418/svelte-audio-renderer';

export const sections: NavSection[] = [
	{
		title: 'Getting started',
		pages: [
			{ href: '/', title: 'Introduction' },
			{ href: '/docs/getting-started', title: 'Getting started' }
		]
	},
	{
		title: 'Guides',
		pages: [
			{ href: '/docs/elements', title: 'Elements' },
			{ href: '/docs/attributes', title: 'Attributes' },
			{ href: '/docs/connections', title: 'Connections' },
			{ href: '/docs/sources', title: 'Sources and events' },
			{ href: '/docs/audio-node', title: 'Direct node access' },
			{ href: '/docs/worklets', title: 'Audio worklets' },
			{ href: '/docs/offline', title: 'Offline rendering' },
			{ href: '/docs/typescript', title: 'TypeScript' }
		]
	},
	{
		title: 'Reference',
		pages: [
			{ href: '/docs/api', title: 'API' },
			{ href: '/docs/limitations', title: 'Limitations' }
		]
	},
	{
		title: 'Examples',
		pages: [
			{ href: '/examples/tone', title: 'Tone' },
			{ href: '/examples/envelope', title: 'Envelope' },
			{ href: '/examples/keyboard', title: 'Keyboard' },
			{ href: '/examples/modulation', title: 'Modulation' },
			{ href: '/examples/echo', title: 'Echo' },
			{ href: '/examples/visualiser', title: 'Visualiser' },
			{ href: '/examples/worklet', title: 'Noise worklet' },
			{ href: '/examples/offline', title: 'Offline render' }
		]
	},
	{
		title: 'Advanced examples',
		pages: [
			{ href: '/examples/drum-machine', title: 'Drum machine' },
			{ href: '/examples/synth', title: 'Polyphonic synth' },
			{ href: '/examples/effects-rack', title: 'Effects rack' },
			{ href: '/examples/spatial', title: 'Spatial audio' }
		]
	}
];

export const pages: NavPage[] = sections.flatMap((section) => section.pages);
