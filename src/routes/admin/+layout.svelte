<script lang="ts">
	/**
	 * /admin/* — Full-Width Editorial Administrator Dashboard Shell
	 * - Desktop (>= 1024px): Edge-to-edge full-width layout with sticky left sidebar (`lg:w-72`).
	 * - Mobile (< 1024px): Clean sticky top bar + bottom-right expandable FAB menu.
	 * - Global Maintenance Reminder Strip appears on every admin page while maintenance mode is active.
	 */
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { COUPLE, SITE } from '#lib/constants.ts';
	import Icon, { type IconName } from '#lib/components/icons/Icon.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	interface AdminMenuItem {
		path: '/admin/overview' | '/admin/link' | '/admin/comments';
		label: string;
		desc: string;
		icon: IconName;
	}

	const menuItems: AdminMenuItem[] = [
		{
			path: '/admin/overview',
			label: 'Ringkasan',
			desc: 'Statistik kunjungan & kontrol situs',
			icon: 'shield'
		},
		{
			path: '/admin/link',
			label: 'Generator Link',
			desc: 'Buat tautan personal & pesan WA',
			icon: 'share-box'
		},
		{
			path: '/admin/comments',
			label: 'Kehadiran & Ucapan',
			desc: 'Filter RSVP, susun urutan & moderasi',
			icon: 'chat'
		}
	];

	const activeItem = $derived(
		menuItems.find((item) => page.url.pathname.startsWith(item.path)) ?? menuItems[0]
	);
	const isOnOverview = $derived(page.url.pathname.startsWith('/admin/overview'));
	const initialGroom = $derived((COUPLE.groom.nickname ?? 'A').trim().charAt(0).toUpperCase());
	const initialBride = $derived((COUPLE.bride.nickname ?? 'J').trim().charAt(0).toUpperCase());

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

	function formatMaintenanceTime(ts: number | null): string {
		if (!ts) return '';
		try {
			return new Intl.DateTimeFormat('id-ID', {
				day: '2-digit',
				month: 'short',
				hour: '2-digit',
				minute: '2-digit'
			}).format(new Date(ts));
		} catch {
			return '';
		}
	}
</script>

<div class="min-h-dvh w-full bg-canvas text-ink-primary">
	<!-- Mobile Compact Top Bar (< 1024px) -->
	<header
		class="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-ink-brand/20 bg-surface/95 px-4 py-3 backdrop-blur-xs lg:hidden"
	>
		<div class="flex min-w-0 items-center gap-3">
			<span
				aria-hidden="true"
				class="admin-seal grid size-9 shrink-0 place-items-center rounded-full font-editorial text-sm text-surface italic"
			>
				{initialGroom}&amp;{initialBride}
			</span>
			<div class="min-w-0">
				<span class="block font-display text-xs font-semibold tracking-[0.18em] text-ink-brand uppercase">
					{SITE.title}
				</span>
				<p class="truncate font-sans text-sm font-semibold text-ink-primary">
					{activeItem.label}
				</p>
			</div>
		</div>

		<a
			href={resolve('/')}
			class="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-ink-brand/40 bg-canvas px-3.5 py-1.5 text-xs font-semibold text-ink-primary transition-colors hover:border-ink-brand hover:text-ink-brand"
		>
			<Icon name="home" size={15} class="text-ink-brand" />
			<span>Undangan</span>
		</a>
	</header>

	<!-- Full-Width Viewport Shell -->
	<div class="flex min-h-dvh w-full flex-col lg:flex-row">
		<!-- Desktop Sticky Full-Height Sidebar (>= 1024px) -->
		<aside
			aria-label="Menu navigasi administrator"
			class="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-72 lg:shrink-0 lg:flex-col lg:justify-between lg:overflow-y-auto lg:border-r lg:border-ink-brand/20 lg:bg-surface lg:p-6"
		>
			<div>
				<!-- Editorial Brand Header -->
				<div class="flex items-center gap-3.5 border-b border-ink-brand/20 pb-5">
					<div
						aria-hidden="true"
						class="admin-seal relative grid size-12 shrink-0 place-items-center rounded-full text-surface"
					>
						<svg viewBox="0 0 100 100" class="absolute inset-0 size-full">
							<circle
								cx="50"
								cy="50"
								r="44"
								fill="none"
								stroke="currentColor"
								stroke-opacity="0.55"
								stroke-width="1.5"
							/>
						</svg>
						<span class="relative font-editorial text-base leading-none italic">
							{initialGroom}&amp;{initialBride}
						</span>
					</div>
					<div class="min-w-0">
						<span class="block font-display text-xs font-semibold tracking-[0.2em] text-ink-brand uppercase">
							Dashboard
						</span>
						<p class="truncate font-editorial text-2xl leading-tight font-medium text-ink-primary italic">
							{SITE.title}
						</p>
						<p class="truncate font-sans text-xs text-ink-secondary">
							{data.user.email}
						</p>
					</div>
				</div>

				<!-- Navigation Links -->
				<nav class="mt-6 space-y-1.5" aria-label="Menu Utama Admin">
					{#each menuItems as item (item.path)}
						{@const isActive = page.url.pathname.startsWith(item.path)}
						<a
							href={resolve(item.path)}
							aria-current={isActive ? 'page' : undefined}
							class="group flex items-start gap-3 rounded-2xl border px-3.5 py-3 transition-colors {isActive
								? 'border-ink-brand/40 bg-subtle/60 text-ink-primary'
								: 'border-transparent text-ink-secondary hover:border-ink-brand/20 hover:bg-canvas/70 hover:text-ink-primary'}"
						>
							<Icon
								name={item.icon}
								size={19}
								class="mt-0.5 shrink-0 {isActive ? 'text-ink-brand' : 'text-ink-secondary group-hover:text-ink-brand'}"
							/>
							<div class="min-w-0">
								<p class="text-sm font-semibold {isActive ? 'text-ink-brand' : 'text-ink-primary'}">
									{item.label}
								</p>
								<p class="mt-0.5 text-xs leading-snug text-ink-secondary">
									{item.desc}
								</p>
							</div>
						</a>
					{/each}
				</nav>
			</div>

			<!-- Sidebar Footer Actions -->
			<div class="mt-8 space-y-2.5 border-t border-ink-brand/20 pt-5">
				<a
					href={resolve('/')}
					class="inline-flex min-h-11 w-full items-center justify-between rounded-full border border-ink-brand/35 bg-canvas px-4 py-2 text-sm font-medium text-ink-primary transition-colors hover:border-ink-brand hover:text-ink-brand"
				>
					<span class="inline-flex items-center gap-2">
						<Icon name="home" size={16} class="text-ink-brand" />
						<span>Lihat Undangan</span>
					</span>
					<Icon name="arrow-right" size={15} class="text-ink-secondary" />
				</a>

				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<form method="POST" action="/admin?/signOut">
					<button
						type="submit"
						data-testid="admin-signout-btn"
						class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-status-error/50 bg-surface px-4 py-2 text-sm font-semibold text-status-error transition-colors hover:bg-status-error hover:text-surface"
					>
						<Icon name="logout" size={16} />
						<span>Keluar Sesi</span>
					</button>
				</form>
			</div>
		</aside>

		<!-- Full-Width Main Content Area -->
		<main class="min-w-0 flex-1 px-4 py-6 pb-28 sm:px-8 sm:py-8 sm:pb-28 lg:px-10 lg:py-9 lg:pb-14 xl:px-12">
			<!-- Persistent Anti-Forget Maintenance Strip across ALL Admin Routes -->
			{#if data.maintenance.enabled}
				<div
					role="alert"
					data-testid="admin-global-maintenance-alert"
					class="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-status-error/55 bg-subtle/60 px-5 py-4 sm:flex-row sm:items-center"
				>
					<div class="flex items-start gap-3">
						<span
							class="mt-1 size-2.5 shrink-0 rounded-full bg-status-error"
							aria-hidden="true"
						></span>
						<div class="text-sm leading-relaxed text-ink-primary">
							<p class="font-semibold text-status-error">
								Mode Pemeliharaan Sedang Aktif
								{#if data.maintenance.updatedAt}
									<span class="font-normal text-ink-secondary">
										(sejak {formatMaintenanceTime(data.maintenance.updatedAt)})
									</span>
								{/if}
							</p>
							<p class="mt-0.5 text-ink-secondary">
								Tamu publik saat ini dialihkan ke halaman penyesuaian. Jangan lupa matikan kembali saat selesai.
							</p>
						</div>
					</div>

					{#if !isOnOverview}
						<a
							href={resolve('/admin/overview')}
							class="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-status-error px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-ink-primary"
						>
							<span>Matikan di Ringkasan</span>
							<Icon name="arrow-right" size={14} />
						</a>
					{/if}
				</div>
			{/if}

			{@render children()}
		</main>
	</div>

	<!-- Floating Scroll-Up FAB -->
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
			class="inline-flex min-h-12 min-w-12 items-center justify-center gap-1.5 rounded-full border border-ink-brand/55 bg-surface px-3.5 py-2.5 text-ink-brand shadow-sm transition-all hover:bg-ink-brand hover:text-surface"
		>
			<Icon name="arrow-up" size={20} />
			<span class="hidden text-xs font-semibold sm:inline">Atas</span>
		</button>
	</div>

	<!-- Mobile Expandable FAB Menu (< 1024px) -->
	<div class="fixed right-4 bottom-4 z-50 lg:hidden">
		{#if isMobileFabOpen}
			<button
				type="button"
				aria-label="Tutup menu navigasi admin"
				onclick={() => (isMobileFabOpen = false)}
				class="fixed inset-0 z-40 bg-ink-primary/40 backdrop-blur-[1px]"
				tabindex="-1"
			></button>

			<div
				role="dialog"
				aria-label="Menu Navigasi Admin"
				data-testid="admin-mobile-fab-drawer"
				class="relative z-50 mb-3 w-76 rounded-3xl border border-ink-brand/40 bg-surface p-5 shadow-lg"
			>
				<div class="border-b border-ink-brand/20 pb-3">
					<span class="font-display text-xs font-semibold tracking-[0.2em] text-ink-brand uppercase">
						Menu Pengelola
					</span>
					<p class="mt-0.5 truncate text-xs text-ink-secondary">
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
							class="flex min-h-11 items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-sm font-semibold transition-colors {isActive
								? 'border-ink-brand bg-ink-brand text-surface'
								: 'border-ink-brand/20 bg-canvas/70 text-ink-primary hover:border-ink-brand'}"
						>
							<Icon name={item.icon} size={18} />
							<span class="truncate">{item.label}</span>
						</a>
					{/each}
				</nav>

				<div class="mt-3.5 flex flex-col gap-2 border-t border-ink-brand/20 pt-3.5">
					<a
						href={resolve('/')}
						onclick={() => (isMobileFabOpen = false)}
						class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink-brand/35 bg-canvas px-4 py-2 text-sm font-medium text-ink-primary hover:border-ink-brand"
					>
						<Icon name="home" size={16} class="text-ink-brand" />
						<span>Lihat Undangan Publik</span>
					</a>

					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<form method="POST" action="/admin?/signOut">
						<button
							type="submit"
							class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-status-error/50 bg-surface px-4 py-2 text-sm font-semibold text-status-error hover:bg-status-error hover:text-surface"
						>
							<Icon name="logout" size={16} />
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
				class="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink-brand px-5 py-3 text-sm font-semibold text-surface shadow-md transition-colors hover:bg-ink-primary"
			>
				<Icon name={isMobileFabOpen ? 'cross' : 'menu'} size={18} />
				<span>{isMobileFabOpen ? 'Tutup' : 'Menu Admin'}</span>
			</button>
		</div>
	</div>
</div>

<style>
	.admin-seal {
		background: radial-gradient(circle at 35% 30%, #a65540 0%, #8e412e 55%, #6e2f20 100%);
		box-shadow: 0 6px 16px -6px rgba(110, 47, 32, 0.6);
	}
</style>
