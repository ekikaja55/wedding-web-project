<script lang="ts">
	/**
	 * /admin/* — Editorial Administrator Dashboard Shell
	 * - Desktop (>= 1024px): Sticky Full-Height Docs-Style Sidebar (`sticky top-0 h-dvh`) with
	 *   hierarchical categories and active vertical indicator bar.
	 * - Mobile (< 1024px): Compact 1-line top header bar + Expandable FAB Menu at bottom-right
	 *   + Scroll-Up FAB (`BackToTopFab`) above it.
	 */
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { SITE } from '#lib/constants.ts';
	import Icon, { type IconName } from '#lib/components/icons/Icon.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	interface AdminMenuItem {
		path: '/admin/overview' | '/admin/link' | '/admin/comments';
		label: string;
		desc: string;
		code: string;
		category: string;
		icon: IconName;
	}

	const menuItems: AdminMenuItem[] = [
		{
			path: '/admin/overview',
			label: 'Overview & Kunjungan',
			desc: 'Statistik kunjungan & ringkasan RSVP',
			code: '01',
			category: 'ANALYTICS & METRICS',
			icon: 'shield'
		},
		{
			path: '/admin/link',
			label: 'Generator Link Tamu',
			desc: 'Buat tautan ?to= tunggal & bulk',
			code: '02',
			category: 'GUEST & RSVP MANAGEMENT',
			icon: 'share-box'
		},
		{
			path: '/admin/comments',
			label: 'Kehadiran & Ucapan',
			desc: 'Filter RSVP hadir & moderasi doa',
			code: '03',
			category: 'GUEST & RSVP MANAGEMENT',
			icon: 'chat'
		}
	];

	const activeItem = $derived(
		menuItems.find((item) => page.url.pathname.startsWith(item.path)) ?? menuItems[0]
	);

	let isMobileFabOpen = $state(false);
	let showScrollTop = $state(false);

	$effect(() => {
		if (typeof window === 'undefined') return;
		const onScroll = () => {
			showScrollTop = window.scrollY > 260;
		};
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});

	function scrollToTop() {
		if (typeof window === 'undefined') return;
		const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollTo({
			top: 0,
			behavior: prefersReduced ? 'auto' : 'smooth'
		});
	}
</script>

<div class="min-h-dvh w-full bg-canvas text-ink-primary">
	<!-- Mobile Compact Top Bar (< 1024px) -->
	<header
		class="sticky top-0 z-30 flex items-center justify-between border-b border-hairline bg-surface/95 px-4 py-3 backdrop-blur-xs lg:hidden"
	>
		<div class="min-w-0">
			<span class="font-mono-tabular text-[10px] font-bold tracking-[0.2em] text-ink-brand uppercase">
				ADMIN / {SITE.title}
			</span>
			<p class="truncate font-display-title text-base font-semibold text-ink-primary">
				{activeItem.code}. {activeItem.label}
			</p>
		</div>

		<a
			href={resolve('/')}
			class="inline-flex min-h-9 shrink-0 items-center gap-1.5 border border-hairline bg-canvas px-3 py-1.5 font-mono-tabular text-[11px] font-semibold tracking-wider text-ink-primary uppercase transition-colors hover:border-ink-brand"
		>
			<Icon name="home" size={14} />
			<span>Publik</span>
		</a>
	</header>

	<div class="mx-auto flex min-h-dvh max-w-7xl flex-col lg:flex-row">
		<!-- Desktop Sticky Full-Height Docs-Style Sidebar (>= 1024px) -->
		<aside
			aria-label="Menu navigasi administrator (Desktop Docs Sidebar)"
			class="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-76 lg:shrink-0 lg:flex-col lg:justify-between lg:overflow-y-auto lg:border-r lg:border-hairline lg:bg-surface lg:p-6"
		>
			<div>
				<!-- Docs Brand Header -->
				<div class="border-b border-hairline pb-5">
					<div class="flex items-center justify-between">
						<span class="font-mono-tabular text-[11px] font-bold tracking-[0.22em] text-ink-brand uppercase">
							ADMIN DOCS CONSOLE
						</span>
						<span class="border border-ink-brand/40 bg-subtle/60 px-2 py-0.5 font-mono-tabular text-[10px] font-semibold text-ink-primary">
							v1.0
						</span>
					</div>
					<p class="mt-1.5 font-display-title text-2xl font-semibold text-ink-primary">
						{SITE.title}
					</p>
					<p class="mt-0.5 truncate font-mono-tabular text-xs text-ink-secondary">
						{data.user.email}
					</p>
				</div>

				<!-- Docs Section 1: Analytics -->
				<div class="mt-6">
					<p class="px-3 font-mono-tabular text-[10px] font-bold tracking-[0.22em] text-ink-secondary uppercase">
						01 / ANALYTICS &amp; METRICS
					</p>
					<nav class="mt-2" aria-label="Kategori Analytics">
						{#each menuItems.filter((i) => i.code === '01') as item (item.path)}
							{@const isActive = page.url.pathname.startsWith(item.path)}
							<a
								href={resolve(item.path)}
								aria-current={isActive ? 'page' : undefined}
								class="group flex items-start gap-3 border-l-2 px-3.5 py-2.5 transition-colors {isActive
									? 'border-ink-brand bg-subtle/55 text-ink-primary'
									: 'border-transparent text-ink-secondary hover:border-hairline hover:bg-canvas/60 hover:text-ink-primary'}"
							>
								<Icon
									name={item.icon}
									size={17}
									class="mt-0.5 shrink-0 {isActive ? 'text-ink-brand' : 'text-ink-secondary'}"
								/>
								<div class="min-w-0">
									<p class="text-xs font-semibold tracking-wider uppercase {isActive ? 'text-ink-brand' : 'text-ink-primary'}">
										{item.label}
									</p>
									<p class="mt-0.5 text-[11px] leading-snug text-ink-secondary">
										{item.desc}
									</p>
								</div>
							</a>
						{/each}
					</nav>
				</div>

				<!-- Docs Section 2: Guest & RSVP Management -->
				<div class="mt-6">
					<p class="px-3 font-mono-tabular text-[10px] font-bold tracking-[0.22em] text-ink-secondary uppercase">
						02 / GUEST &amp; RSVP
					</p>
					<nav class="mt-2 space-y-1" aria-label="Kategori Manajemen Tamu">
						{#each menuItems.filter((i) => i.code !== '01') as item (item.path)}
							{@const isActive = page.url.pathname.startsWith(item.path)}
							<a
								href={resolve(item.path)}
								aria-current={isActive ? 'page' : undefined}
								class="group flex items-start gap-3 border-l-2 px-3.5 py-2.5 transition-colors {isActive
									? 'border-ink-brand bg-subtle/55 text-ink-primary'
									: 'border-transparent text-ink-secondary hover:border-hairline hover:bg-canvas/60 hover:text-ink-primary'}"
							>
								<Icon
									name={item.icon}
									size={17}
									class="mt-0.5 shrink-0 {isActive ? 'text-ink-brand' : 'text-ink-secondary'}"
								/>
								<div class="min-w-0">
									<p class="text-xs font-semibold tracking-wider uppercase {isActive ? 'text-ink-brand' : 'text-ink-primary'}">
										{item.label}
									</p>
									<p class="mt-0.5 text-[11px] leading-snug text-ink-secondary">
										{item.desc}
									</p>
								</div>
							</a>
						{/each}
					</nav>
				</div>
			</div>

			<!-- Docs Section 3: System & Access Footer -->
			<div class="mt-8 border-t border-hairline pt-5">
				<p class="mb-2.5 px-1 font-mono-tabular text-[10px] font-bold tracking-[0.22em] text-ink-secondary uppercase">
					03 / SYSTEM &amp; ACCESS
				</p>
				<div class="flex flex-col gap-2">
					<a
						href={resolve('/')}
						class="inline-flex min-h-10 items-center justify-between border border-hairline bg-canvas px-3.5 py-2 text-xs font-medium tracking-[0.14em] text-ink-primary uppercase transition-colors hover:border-ink-brand"
					>
						<span class="inline-flex items-center gap-2">
							<Icon name="home" size={15} class="text-ink-brand" />
							<span>Halaman Publik</span>
						</span>
						<Icon name="arrow-right" size={14} class="text-ink-secondary" />
					</a>

					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<form method="POST" action="/admin?/signOut">
						<button
							type="submit"
							data-testid="admin-signout-btn"
							class="inline-flex min-h-10 w-full items-center justify-center gap-2 border border-status-error/50 bg-surface px-3.5 py-2 text-xs font-medium tracking-[0.14em] text-status-error uppercase transition-colors hover:bg-status-error hover:text-surface"
						>
							<Icon name="logout" size={15} />
							<span>Keluar Sesi</span>
						</button>
					</form>
				</div>
			</div>
		</aside>

		<!-- Main Content Area -->
		<main class="min-w-0 flex-1 p-4 pb-28 sm:p-8 sm:pb-28 lg:p-10 lg:pb-14">
			{@render children()}
		</main>
	</div>

	<!-- Floating Scroll-Up FAB (Mobile & Desktop) -->
	<div
		class="fixed right-4 bottom-20 z-40 transition-all duration-300 lg:right-6 lg:bottom-6 {showScrollTop
			? 'pointer-events-auto translate-y-0 opacity-100'
			: 'pointer-events-none translate-y-3 opacity-0'}"
	>
		<button
			type="button"
			onclick={scrollToTop}
			aria-label="Gulir kembali ke atas"
			title="Ke Atas"
			data-testid="admin-scroll-top-fab"
			class="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 border border-ink-brand/55 bg-surface/95 px-3 py-2.5 text-ink-brand shadow-sm backdrop-blur-xs transition-all hover:bg-ink-brand hover:text-surface"
		>
			<Icon name="arrow-up" size={18} />
			<span class="hidden font-mono-tabular text-[11px] font-bold tracking-[0.16em] uppercase sm:inline">
				Atas
			</span>
		</button>
	</div>

	<!-- Mobile Expandable FAB Menu (< 1024px) -->
	<div class="fixed right-4 bottom-4 z-50 lg:hidden">
		{#if isMobileFabOpen}
			<!-- Backdrop to dismiss FAB menu -->
			<button
				type="button"
				aria-label="Tutup menu navigasi admin"
				onclick={() => (isMobileFabOpen = false)}
				class="fixed inset-0 z-40 bg-ink-primary/35 backdrop-blur-[1px]"
				tabindex="-1"
			></button>

			<!-- Floating Drawer Card -->
			<div
				role="dialog"
				aria-label="Menu Navigasi Admin"
				data-testid="admin-mobile-fab-drawer"
				class="arch-card arch-card-offset relative z-50 mb-3 w-72 border-ink-brand/55 bg-surface p-4 shadow-md"
			>
				<div class="border-b border-hairline pb-2.5">
					<span class="font-mono-tabular text-[10px] font-bold tracking-[0.2em] text-ink-brand uppercase">
						NAVIGASI ADMIN
					</span>
					<p class="mt-0.5 truncate font-mono-tabular text-[11px] text-ink-secondary">
						{data.user.email}
					</p>
				</div>

				<nav class="mt-3 space-y-1.5" aria-label="Menu Admin Mobile">
					{#each menuItems as item (item.path)}
						{@const isActive = page.url.pathname.startsWith(item.path)}
						<a
							href={resolve(item.path)}
							onclick={() => (isMobileFabOpen = false)}
							aria-current={isActive ? 'page' : undefined}
							class="flex min-h-11 items-center gap-3 border px-3 py-2 text-xs font-semibold tracking-wider uppercase transition-colors {isActive
								? 'border-ink-brand bg-ink-brand text-surface'
								: 'border-hairline bg-canvas/65 text-ink-primary hover:border-ink-brand'}"
						>
							<Icon name={item.icon} size={16} />
							<span class="font-mono-tabular text-[10px] opacity-75">{item.code}</span>
							<span class="truncate">{item.label}</span>
						</a>
					{/each}
				</nav>

				<div class="mt-3 flex flex-col gap-1.5 border-t border-hairline pt-3">
					<a
						href={resolve('/')}
						onclick={() => (isMobileFabOpen = false)}
						class="inline-flex min-h-10 items-center justify-center gap-2 border border-hairline bg-canvas px-3 py-2 text-xs font-semibold tracking-[0.14em] text-ink-primary uppercase hover:border-ink-brand"
					>
						<Icon name="home" size={15} />
						<span>Lihat Undangan Publik</span>
					</a>

					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<form method="POST" action="/admin?/signOut">
						<button
							type="submit"
							class="inline-flex min-h-10 w-full items-center justify-center gap-2 border border-status-error/50 bg-surface px-3 py-2 text-xs font-semibold tracking-[0.14em] text-status-error uppercase hover:bg-status-error hover:text-surface"
						>
							<Icon name="logout" size={15} />
							<span>Keluar Sesi</span>
						</button>
					</form>
				</div>
			</div>
		{/if}

		<div class="relative z-50 flex justify-end">
			<button
				type="button"
				onclick={() => (isMobileFabOpen = !isMobileFabOpen)}
				aria-expanded={isMobileFabOpen}
				aria-label={isMobileFabOpen ? 'Tutup menu admin' : 'Buka menu admin'}
				data-testid="admin-mobile-fab-trigger"
				class="inline-flex min-h-12 items-center justify-center gap-2 border-2 border-ink-brand bg-ink-brand px-4 py-3 font-mono-tabular text-xs font-bold tracking-[0.18em] text-surface uppercase shadow-sm transition-all hover:bg-ink-primary active:translate-y-px"
			>
				<Icon name={isMobileFabOpen ? 'cross' : 'menu'} size={18} />
				<span>{isMobileFabOpen ? 'Tutup' : 'Menu Admin'}</span>
			</button>
		</div>
	</div>
</div>
