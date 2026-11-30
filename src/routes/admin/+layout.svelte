<script lang="ts">
	/**
	 * /admin/* — Editorial Administrator Dashboard Shell
	 * 3 primary sidebar routes (/admin/overview, /admin/link, /admin/comments)
	 * plus direct return link to public invitation (/) and Sign Out action.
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
		code: string;
		icon: IconName;
	}

	const menuItems: AdminMenuItem[] = [
		{ path: '/admin/overview', label: 'Overview & Kunjungan', code: '01', icon: 'shield' },
		{ path: '/admin/link', label: 'Generator Link Tamu', code: '02', icon: 'share-box' },
		{ path: '/admin/comments', label: 'Moderasi Ucapan', code: '03', icon: 'chat' }
	];
</script>

<div class="min-h-dvh w-full bg-canvas text-ink-primary">
	<div class="mx-auto grid min-h-dvh max-w-7xl grid-cols-1 lg:grid-cols-12">
		<!-- Sidebar Navigation (3 Cols on Desktop, Top Panel on Mobile) -->
		<aside
			aria-label="Menu navigasi administrator"
			class="flex flex-col justify-between border-b border-hairline bg-surface p-5 sm:p-6 lg:col-span-3 lg:border-r lg:border-b-0"
		>
			<div>
				<!-- Brand Header -->
				<div class="border-b border-hairline pb-4">
					<span class="font-mono-tabular text-[11px] font-medium tracking-[0.22em] text-ink-brand uppercase">
						ADMIN CONSOLE
					</span>
					<p class="mt-1 font-display-title text-xl font-semibold text-ink-primary">
						{SITE.title}
					</p>
					<p class="mt-0.5 truncate font-mono-tabular text-xs text-ink-secondary">
						{data.user.email}
					</p>
				</div>

				<!-- 3 Admin Menu Links -->
				<nav class="mt-5" aria-label="Sub-halaman admin">
					<ul class="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
						{#each menuItems as item (item.path)}
							{@const isActive = page.url.pathname.startsWith(item.path)}
							<li>
								<a
									href={resolve(item.path)}
									aria-current={isActive ? 'page' : undefined}
									class="flex min-h-11 items-center gap-3 border px-3.5 py-2.5 text-xs font-medium tracking-wider uppercase transition-colors {isActive
										? 'border-ink-brand bg-ink-brand text-surface'
										: 'border-hairline bg-canvas/55 text-ink-primary hover:border-ink-brand'}"
								>
									<Icon name={item.icon} size={17} />
									<span class="font-mono-tabular text-[10px] opacity-75">{item.code}</span>
									<span class="truncate">{item.label}</span>
								</a>
							</li>
						{/each}
					</ul>
				</nav>
			</div>

			<!-- Footer Controls: Back to Public & Sign Out -->
			<div class="mt-6 flex flex-col gap-2 border-t border-hairline pt-4 sm:flex-row lg:flex-col">
				<a
					href={resolve('/')}
					class="inline-flex min-h-11 flex-1 items-center justify-center gap-2 border border-hairline bg-canvas px-4 py-2 text-xs font-medium tracking-[0.14em] text-ink-primary uppercase transition-colors hover:border-ink-brand"
				>
					<Icon name="home" size={16} />
					<span>Halaman Publik</span>
				</a>

				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<form method="POST" action="/admin?/signOut" class="flex-1">
					<button
						type="submit"
						data-testid="admin-signout-btn"
						class="inline-flex min-h-11 w-full items-center justify-center gap-2 border border-status-error/50 bg-surface px-4 py-2 text-xs font-medium tracking-[0.14em] text-status-error uppercase transition-colors hover:bg-status-error hover:text-surface"
					>
						<Icon name="logout" size={16} />
						<span>Keluar</span>
					</button>
				</form>
			</div>
		</aside>

		<!-- Main Content Area (9 Cols on Desktop) -->
		<main class="p-5 sm:p-8 lg:col-span-9 lg:p-10">
			{@render children()}
		</main>
	</div>
</div>
