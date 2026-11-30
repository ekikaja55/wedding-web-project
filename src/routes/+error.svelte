<script lang="ts">
	/**
	 * +error.svelte — Architectural Editorial Error & 404 Page
	 * Preserves the Balinese Architectural Terracotta & Linen aesthetic whenever
	 * a guest navigates to a non-existent path or encounters a runtime route error.
	 */
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { COUPLE, EVENT, SITE } from '#lib/constants.ts';
	import BotanicalArt from '#lib/components/icons/BotanicalArt.svelte';
	import Icon from '#lib/components/icons/Icon.svelte';
	import MonogramCrest from '#lib/components/icons/MonogramCrest.svelte';

	const status = $derived(page.status || 404);
	const isNotFound = $derived(status === 404);

	const headline = $derived(
		isNotFound ? 'Halaman Tidak Ditemukan' : 'Terjadi Kendala Teknis Sementara'
	);

	const description = $derived(
		isNotFound
			? 'Tautan yang Anda tuju tidak tersedia atau telah berpindah. Silakan kembali ke halaman utama undangan pernikahan kami.'
			: page.error?.message ||
					'Mohon maaf atas ketidaknyamanan ini. Silakan muat ulang halaman atau kembali ke beranda undangan.'
	);
</script>

<svelte:head>
	<title>{status} {headline} / {SITE.title}</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<main class="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-4 py-12 sm:px-8">
	<div class="arch-card arch-card-offset relative w-full max-w-xl border-ink-brand/45 p-7 text-center sm:p-11">
		<div class="pointer-events-none absolute -top-4 -right-4 text-accent-cinnamon/20" aria-hidden="true">
			<BotanicalArt variant="rose-boutonniere" size={136} />
		</div>

		<div class="relative z-10 flex flex-col items-center">
			<MonogramCrest size="sm" showRing={true} />

			<span class="mt-5 inline-flex items-center gap-2 border border-ink-brand/45 bg-subtle/60 px-3.5 py-1 font-mono-tabular text-xs font-bold tracking-[0.22em] text-ink-brand uppercase">
				<span>STATUS {status}</span>
				<span>/</span>
				<span>{isNotFound ? 'NOT FOUND' : 'ERROR'}</span>
			</span>

			<h1 class="mt-4 font-display-title text-2xl font-bold text-ink-primary sm:text-4xl">
				{headline}
			</h1>

			<div class="mx-auto my-4 h-0.5 w-16 bg-accent-cinnamon" aria-hidden="true"></div>

			<p class="max-w-md text-base leading-relaxed font-medium text-ink-secondary">
				{description}
			</p>

			<div class="mt-7 flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
				<a
					href={resolve('/')}
					class="inline-flex min-h-12 w-full items-center justify-center gap-2.5 bg-ink-brand px-7 py-3.5 text-xs font-bold tracking-[0.18em] text-surface uppercase transition-colors hover:bg-ink-primary sm:w-auto"
				>
					<Icon name="home" size={18} />
					<span>Kembali ke Undangan</span>
				</a>
			</div>

			<p class="mt-8 border-t border-ink-brand/25 pt-4 font-mono-tabular text-xs font-semibold tracking-[0.18em] text-ink-secondary uppercase">
				{COUPLE.groom.nickname} &amp; {COUPLE.bride.nickname} / {EVENT.displayDate}
			</p>
		</div>
	</div>
</main>
