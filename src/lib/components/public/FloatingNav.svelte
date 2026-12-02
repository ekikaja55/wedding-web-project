<script lang="ts">
	/**
	 * FloatingNav
	 * - Mobile (< 768px): centered bottom dock, icon-only, 44px tap targets.
	 * - Desktop (>= 768px): vertical rail on the right edge.
	 * - Admin entry appended when `isAdmin === true`.
	 */
	import { resolve } from '$app/paths';
	import Icon, { type IconName } from '#lib/components/icons/Icon.svelte';

	interface Props {
		isAdmin?: boolean;
	}

	let { isAdmin = false }: Props = $props();

	interface NavSectionItem {
		id: string;
		href: `#${string}`;
		label: string;
		icon: IconName;
	}

	const sections: NavSectionItem[] = [
		{ id: 'hero', href: '#hero', label: 'Beranda', icon: 'home' },
		{ id: 'couple', href: '#couple', label: 'Mempelai', icon: 'heart' },
		{ id: 'event', href: '#event', label: 'Waktu Acara', icon: 'calendar' },
		{ id: 'location', href: '#location', label: 'Lokasi', icon: 'map-location' },
		{ id: 'wishes', href: '#wishes', label: 'Doa & Ucapan', icon: 'chat' },
		{ id: 'gift', href: '#gift', label: 'Hadiah Pernikahan', icon: 'present' }
	];

	let activeSection = $state('hero');

	$effect(() => {
		if (typeof IntersectionObserver === 'undefined') return;

		const elements = sections
			.map((item) => document.getElementById(item.id))
			.filter((el): el is HTMLElement => el !== null);

		if (elements.length === 0) return;

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) activeSection = entry.target.id;
				}
			},
			{ rootMargin: '-30% 0px -55% 0px', threshold: 0 }
		);

		for (const el of elements) observer.observe(el);
		return () => observer.disconnect();
	});
</script>

<!-- Mobile dock -->
<nav
	aria-label="Navigasi utama undangan (Mobile)"
	class="fixed left-1/2 z-40 -translate-x-1/2 md:hidden"
	style="bottom: max(0.75rem, env(safe-area-inset-bottom));"
>
	<ul class="flex max-w-[calc(100vw-0.75rem)] items-center gap-1 rounded-full border border-ink-brand/55 bg-surface px-2.5 py-1.5 shadow-sm">
		{#each sections as item (item.id)}
			{@const isActive = activeSection === item.id}
			<li>
				<a
					href={item.href}
					aria-label={item.label}
					aria-current={isActive ? 'location' : undefined}
					onclick={() => (activeSection = item.id)}
					class="nav-link relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-full transition-colors duration-300 {isActive
						? 'bg-subtle/80 text-ink-brand'
						: 'text-ink-primary hover:bg-subtle/40 hover:text-ink-brand'}"
				>
					<Icon name={item.icon} size={22} />
					<span
						aria-hidden="true"
						class="absolute bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-ink-brand transition-opacity duration-300 {isActive
							? 'opacity-100'
							: 'opacity-0'}"
					></span>
				</a>
			</li>
		{/each}
	</ul>
</nav>

<!-- Mobile admin shortcut: separate from the dock, mirrors BackToTopFab -->
{#if isAdmin}
	<a
		href={resolve('/admin/overview')}
		aria-label="Dashboard Admin"
		data-testid="nav-admin-link-mobile"
		class="nav-link fixed bottom-20 left-4 z-40 inline-flex size-12 items-center justify-center rounded-full border border-ink-brand/55 bg-surface text-ink-brand shadow-sm transition-colors duration-500 hover:border-ink-brand hover:bg-ink-brand hover:text-surface active:bg-ink-brand active:text-surface md:hidden"
	>
		<Icon name="shield" size={20} />
	</a>
{/if}

<!-- Desktop rail -->
<nav
	aria-label="Navigasi utama undangan (Desktop)"
	class="fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 md:block"
>
	<ul class="flex flex-col items-center gap-1 rounded-full border border-ink-brand/55 bg-surface px-1.5 py-2.5 shadow-sm">
		{#each sections as item (item.id)}
			{@const isActive = activeSection === item.id}
			<li>
				<a
					href={item.href}
					aria-label={item.label}
					aria-current={isActive ? 'location' : undefined}
					onclick={() => (activeSection = item.id)}
					class="nav-link group relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-full transition-colors duration-300 {isActive
						? 'bg-subtle/80 text-ink-brand'
						: 'text-ink-primary hover:bg-subtle/40 hover:text-ink-brand'}"
				>
					<Icon name={item.icon} size={21} />
					<span
						aria-hidden="true"
						class="absolute top-1/2 right-0.5 size-1.5 -translate-y-1/2 rounded-full bg-ink-brand transition-opacity duration-300 {isActive
							? 'opacity-100'
							: 'opacity-0'}"
					></span>
					<span
						class="pointer-events-none absolute right-full mr-4 hidden border border-ink-brand/40 bg-surface px-3 py-1 font-sans text-sm font-medium whitespace-nowrap text-ink-primary group-hover:block group-focus-visible:block"
					>
						{item.label}
					</span>
				</a>
			</li>
		{/each}

		{#if isAdmin}
			<li class="mt-0.5 border-t border-ink-brand/30 pt-0.5">
				<a
					href={resolve('/admin/overview')}
					aria-label="Dashboard Admin"
					data-testid="nav-admin-link-desktop"
					class="nav-link group relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-ink-brand transition-colors hover:bg-ink-brand hover:text-surface"
				>
					<Icon name="shield" size={21} />
					<span
						class="pointer-events-none absolute right-full mr-4 hidden border border-ink-brand/40 bg-surface px-3 py-1 font-sans text-sm font-medium whitespace-nowrap text-ink-brand group-hover:block group-focus-visible:block"
					>
						Dashboard Admin
					</span>
				</a>
			</li>
		{/if}
	</ul>
</nav>

<style>
	.nav-link:focus-visible {
		outline: 1px solid var(--ink-brand);
		outline-offset: 2px;
	}
</style>
