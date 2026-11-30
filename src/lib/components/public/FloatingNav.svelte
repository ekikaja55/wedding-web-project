<script lang="ts">
	/**
	 * FloatingNav — Mobile-First Adaptive Floating Navigation
	 * - Mobile (< 768px): Centered floating bottom dock (`icon-only` with 44x44px tap targets).
	 * - Desktop (>= 768px): Floating vertical sidebar rail on the right viewport edge.
	 * - Conditional Admin Entry: Appends `/admin/overview` shield icon whenever `isAdmin === true`.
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
					if (entry.isIntersecting) {
						activeSection = entry.target.id;
					}
				}
			},
			{
				rootMargin: '-30% 0px -55% 0px',
				threshold: 0
			}
		);

		for (const el of elements) observer.observe(el);
		return () => observer.disconnect();
	});
</script>

<!-- Mobile Floating Bottom Dock (< 768px) -->
<nav
	aria-label="Navigasi utama undangan (Mobile)"
	class="fixed bottom-3 left-1/2 z-40 -translate-x-1/2 md:hidden"
>
	<ul class="flex items-center gap-1 border border-ink-brand/45 bg-surface/95 px-2 py-1.5 shadow-sm backdrop-blur-xs">
		{#each sections as item (item.id)}
			{@const isActive = activeSection === item.id}
			<li>
				<a
					href={item.href}
					aria-label={item.label}
					aria-current={isActive ? 'location' : undefined}
					onclick={() => (activeSection = item.id)}
					class="inline-flex min-h-11 min-w-11 items-center justify-center transition-colors {isActive
						? 'bg-ink-brand text-surface'
						: 'text-ink-secondary hover:bg-subtle/60 hover:text-ink-primary'}"
				>
					<Icon name={item.icon} size={19} />
				</a>
			</li>
		{/each}

		{#if isAdmin}
			<li class="border-l border-hairline pl-1">
				<a
					href={resolve('/admin/overview')}
					aria-label="Dashboard Admin"
					data-testid="nav-admin-link-mobile"
					class="inline-flex min-h-11 min-w-11 items-center justify-center text-ink-brand transition-colors hover:bg-ink-brand hover:text-surface"
				>
					<Icon name="shield" size={19} />
				</a>
			</li>
		{/if}
	</ul>
</nav>

<!-- Desktop Floating Vertical Sidebar Rail (>= 768px) -->
<nav
	aria-label="Navigasi utama undangan (Desktop)"
	class="fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 md:block"
>
	<ul class="flex flex-col items-center gap-1.5 border border-ink-brand/40 bg-surface/95 p-2 shadow-sm backdrop-blur-xs">
		{#each sections as item (item.id)}
			{@const isActive = activeSection === item.id}
			<li>
				<a
					href={item.href}
					aria-label={item.label}
					title={item.label}
					aria-current={isActive ? 'location' : undefined}
					onclick={() => (activeSection = item.id)}
					class="group relative inline-flex min-h-11 min-w-11 items-center justify-center transition-colors {isActive
						? 'bg-ink-brand text-surface'
						: 'text-ink-secondary hover:bg-subtle/60 hover:text-ink-primary'}"
				>
					<Icon name={item.icon} size={19} />
					<span
						class="pointer-events-none absolute right-full mr-3 hidden border border-hairline bg-surface px-2.5 py-1 font-mono-tabular text-[10px] font-medium tracking-[0.18em] whitespace-nowrap text-ink-primary uppercase shadow-2xs group-hover:block group-focus-visible:block"
					>
						{item.label}
					</span>
				</a>
			</li>
		{/each}

		{#if isAdmin}
			<li class="w-full border-t border-hairline pt-1.5">
				<a
					href={resolve('/admin/overview')}
					aria-label="Dashboard Admin"
					title="Dashboard Admin"
					data-testid="nav-admin-link-desktop"
					class="group relative inline-flex min-h-11 min-w-11 items-center justify-center text-ink-brand transition-colors hover:bg-ink-brand hover:text-surface"
				>
					<Icon name="shield" size={19} />
					<span
						class="pointer-events-none absolute right-full mr-3 hidden border border-ink-brand bg-surface px-2.5 py-1 font-mono-tabular text-[10px] font-medium tracking-[0.18em] whitespace-nowrap text-ink-brand uppercase shadow-2xs group-hover:block group-focus-visible:block"
					>
						Dashboard Admin
					</span>
				</a>
			</li>
		{/if}
	</ul>
</nav>
