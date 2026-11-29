import { describe, expect, it, vi } from 'vitest';
import { render } from 'svelte/server';
import DomPage from '../fixtures/DomPage.svelte';

describe('server-side rendering', () => {
	it('renders the page around audio components and never creates an AudioContext', () => {
		const createContext = vi.fn(() => {
			throw new Error('AudioContext does not exist on the server');
		});
		const { body } = render(DomPage, { props: { createContext } });
		expect(body).toContain('<h1>Synth</h1>');
		expect(createContext).not.toHaveBeenCalled();
	});
});
