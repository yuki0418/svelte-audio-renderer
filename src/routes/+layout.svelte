<script lang="ts">
	import type { Snippet } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { pages, repository, sections } from '../docs/nav.js';
	import ThemeToggle from '../docs/ThemeToggle.svelte';
	import '../styles/app.css';

	interface Props {
		children: Snippet;
	}

	interface Heading {
		id: string;
		text: string;
		level: number;
	}

	let { children }: Props = $props();

	let article = $state<HTMLElement>();
	let headings = $state<Heading[]>([]);
	let activeHeading = $state<string>();
	let menuOpen = $state(false);

	const current = $derived(pages.findIndex((entry) => entry.href === page.route.id));
	const previous = $derived(current > 0 ? pages[current - 1] : undefined);
	const next = $derived(current >= 0 ? pages[current + 1] : undefined);
	const sourcePath = $derived(
		`src/routes${page.route.id === '/' ? '' : page.route.id}/+page.svelte`
	);

	afterNavigate(() => {
		menuOpen = false;
		headings = [...(article?.querySelectorAll<HTMLElement>('h2[id], h3[id]') ?? [])].map(
			(element) => ({
				id: element.id,
				text: element.textContent ?? '',
				level: element.tagName === 'H2' ? 2 : 3
			})
		);
		activeHeading = headings[0]?.id;
	});

	$effect(() => {
		if (!article || headings.length === 0) return;

		const observer = new IntersectionObserver(
			(entries) => {
				const visible = entries.find((entry) => entry.isIntersecting);
				if (visible) activeHeading = visible.target.id;
			},
			{ rootMargin: '0px 0px -70% 0px' }
		);
		for (const heading of headings) {
			const element = document.getElementById(heading.id);
			if (element) observer.observe(element);
		}

		return () => observer.disconnect();
	});

	function toggleMenu() {
		menuOpen = !menuOpen;
	}
</script>

<svelte:head>
	<meta
		name="description"
		content="svelte-audio-renderer: a Svelte custom renderer for the Web Audio API."
	/>
</svelte:head>

<a class="skip" href="#content">Skip to content</a>

<header class="topbar">
	<button
		class="menu"
		type="button"
		aria-expanded={menuOpen}
		aria-controls="sidebar"
		onclick={toggleMenu}
	>
		Menu
	</button>
	<a class="brand" href={resolve('/')}>svelte-audio-renderer</a>
	<div class="topbar__end">
		<a class="topbar__link" href={repository} rel="external noreferrer">GitHub</a>
		<ThemeToggle />
	</div>
</header>

<div class="shell">
	<nav id="sidebar" class="sidebar" class:open={menuOpen} aria-label="Documentation">
		{#each sections as section (section.title)}
			<div class="sidebar__section">
				<p class="sidebar__title">{section.title}</p>
				<ul>
					{#each section.pages as entry (entry.href)}
						<li>
							<a
								href={resolve(entry.href)}
								aria-current={entry.href === page.route.id ? 'page' : undefined}
							>
								{entry.title}
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</nav>

	<main id="content" class="main">
		<article class="prose" bind:this={article}>
			{@render children()}
		</article>

		<footer class="page-footer">
			<a class="edit" href="{repository}/blob/main/{sourcePath}" rel="external noreferrer">
				Edit this page on GitHub
			</a>
			{#if previous || next}
				<nav class="pager" aria-label="Pages">
					{#if previous}
						<a class="pager__link" href={resolve(previous.href)}>
							<span>Previous</span>
							{previous.title}
						</a>
					{/if}
					{#if next}
						<a class="pager__link pager__link--next" href={resolve(next.href)}>
							<span>Next</span>
							{next.title}
						</a>
					{/if}
				</nav>
			{/if}
			<p class="license">MIT licensed.</p>
		</footer>
	</main>

	<aside class="toc" aria-label="On this page">
		{#if headings.length > 0}
			<p class="toc__title">On this page</p>
			<ul>
				{#each headings as heading (heading.id)}
					<li class:sub={heading.level === 3}>
						<a
							href="#{heading.id}"
							aria-current={heading.id === activeHeading ? 'location' : undefined}
						>
							{heading.text}
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</aside>
</div>

<style>
	.skip {
		position: absolute;
		left: 1rem;
		top: -3rem;
		z-index: 30;
		padding: 0.5rem 1rem;
		border-radius: 6px;
		background: var(--color-text);
		color: var(--color-bg);
	}

	.skip:focus {
		top: 0.5rem;
	}

	.topbar {
		position: sticky;
		top: 0;
		z-index: 20;
		display: flex;
		align-items: center;
		gap: 1rem;
		height: var(--header-height);
		padding: 0 1.5rem;
		border-bottom: 1px solid var(--color-border);
		background: color-mix(in srgb, var(--color-bg) 90%, transparent);
		backdrop-filter: blur(8px);
	}

	.brand {
		color: var(--color-text);
		font-weight: 650;
		letter-spacing: -0.01em;
	}

	.brand:hover {
		text-decoration: none;
	}

	.topbar__end {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-left: auto;
	}

	.topbar__link {
		padding: 0.35rem 0.6rem;
		border-radius: 6px;
		color: var(--color-text-2);
		font-size: 0.9rem;
		font-weight: 500;
	}

	.topbar__link:hover {
		background: var(--color-bg-mute);
		color: var(--color-text);
		text-decoration: none;
	}

	.menu {
		display: none;
		min-height: 32px;
		padding: 0 0.6rem;
		border: 1px solid var(--color-border);
		border-radius: 6px;
		background: var(--color-bg);
		color: var(--color-text);
		font-size: 0.85rem;
		cursor: pointer;
	}

	.shell {
		display: grid;
		grid-template-columns: var(--sidebar-width) minmax(0, 1fr) var(--toc-width);
		max-width: 1400px;
		margin: 0 auto;
	}

	.sidebar,
	.toc {
		position: sticky;
		top: var(--header-height);
		align-self: start;
		max-height: calc(100dvh - var(--header-height));
		overflow-y: auto;
		padding: 1.75rem 1.25rem 2rem;
	}

	.sidebar {
		border-right: 1px solid var(--color-border);
	}

	.sidebar__section + .sidebar__section {
		margin-top: 1.5rem;
	}

	.sidebar__title,
	.toc__title {
		margin: 0 0 0.4rem;
		color: var(--color-text);
		font-size: 0.85rem;
		font-weight: 600;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.sidebar a {
		display: block;
		padding: 0.3rem 0.65rem;
		border-radius: 6px;
		color: var(--color-muted);
		font-size: 0.9rem;
		line-height: 1.4;
	}

	.sidebar a:hover {
		background: var(--color-bg-mute);
		color: var(--color-text);
		text-decoration: none;
	}

	.sidebar a[aria-current='page'] {
		background: var(--color-accent-soft);
		color: var(--color-accent-text);
		font-weight: 550;
	}

	.main {
		padding: 2.5rem 3rem 4rem;
	}

	.prose {
		max-width: var(--content-width);
		margin: 0 auto;
	}

	.page-footer {
		max-width: var(--content-width);
		margin: 4rem auto 0;
		padding-top: 1.5rem;
		border-top: 1px solid var(--color-border);
		font-size: 0.9rem;
	}

	.edit {
		color: var(--color-muted);
	}

	.pager {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
		margin-top: 1.5rem;
	}

	.pager__link {
		display: grid;
		gap: 0.15rem;
		padding: 0.8rem 1rem;
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		color: var(--color-text);
		font-weight: 550;
		transition: border-color var(--duration);
	}

	.pager__link span {
		color: var(--color-muted);
		font-size: 0.8rem;
		font-weight: 400;
	}

	.pager__link:hover {
		border-color: var(--color-accent);
		text-decoration: none;
	}

	.pager__link--next {
		grid-column: 2;
		text-align: right;
	}

	.license {
		margin: 2rem 0 0;
		color: var(--color-muted);
		font-size: 0.85rem;
	}

	.toc a {
		display: block;
		padding: 0.2rem 0 0.2rem 0.75rem;
		border-left: 1px solid var(--color-border);
		color: var(--color-muted);
		font-size: 0.85rem;
		line-height: 1.45;
	}

	.toc .sub a {
		padding-left: 1.5rem;
	}

	.toc a:hover {
		color: var(--color-text);
		text-decoration: none;
	}

	.toc a[aria-current='location'] {
		border-left-color: var(--color-accent);
		color: var(--color-accent-text);
	}

	@media (max-width: 75rem) {
		.shell {
			grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
		}

		.toc {
			display: none;
		}
	}

	@media (max-width: 50rem) {
		.shell {
			grid-template-columns: minmax(0, 1fr);
		}

		.menu {
			display: inline-flex;
			align-items: center;
		}

		.sidebar {
			position: fixed;
			inset: var(--header-height) 0 0 0;
			z-index: 10;
			display: none;
			max-height: none;
			border-right: 0;
			background: var(--color-bg);
		}

		.sidebar.open {
			display: block;
		}

		.main {
			padding: 1.75rem 1rem 3rem;
		}

		.topbar {
			padding: 0 1rem;
		}
	}
</style>
