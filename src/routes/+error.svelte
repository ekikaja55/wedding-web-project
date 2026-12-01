<script lang="ts">
	/**
	 * +error.svelte — Editorial Error, 404 & 503 Maintenance Page
	 * Mirrors the CurtainGate double-hairline frame and terracotta wax seal monogram.
	 */
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { COUPLE, EVENT, SITE } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';

	const status = $derived(page.status || 404);
	const isMaintenance = $derived(status === 503);
	const isNotFound = $derived(status === 404);

	const eyebrow = $derived(
		isMaintenance
			? 'Penyesuaian Singkat'
			: isNotFound
				? 'Halaman 404'
				: `Kendala Teknis (${status})`
	);

	const headline = $derived(
		isMaintenance
			? 'Undangan Sedang Dalam Penyesuaian'
			: isNotFound
				? 'Halaman Tidak Ditemukan'
				: 'Terjadi Kendala Sementara'
	);

	const description = $derived(
		isMaintenance
			? page.error?.message ||
					'Undangan sedang dalam tahap penyempurnaan singkat. Mohon berkenan kembali beberapa saat lagi.'
			: isNotFound
				? 'Tautan yang Anda tuju tidak tersedia atau telah berpindah. Silakan kembali ke halaman utama undangan pernikahan kami.'
				: page.error?.message ||
						'Mohon maaf atas ketidaknyamanan ini. Silakan muat ulang halaman atau kembali ke beranda undangan.'
	);

	const initialGroom = $derived((COUPLE.groom.nickname ?? 'A').trim().charAt(0).toUpperCase());
	const initialBride = $derived((COUPLE.bride.nickname ?? 'J').trim().charAt(0).toUpperCase());

	function handleReload() {
		if (typeof window !== 'undefined') {
			window.location.reload();
		}
	}
</script>

<svelte:head>
	<title>{headline} / {SITE.title}</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<main
	class="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-clip bg-canvas px-6 py-16 text-center sm:px-10"
>
	<!-- Double hairline architectural frame matching CurtainGate -->
	<div
		aria-hidden="true"
		class="pointer-events-none absolute inset-4 border border-ink-brand/30 sm:inset-8"
	></div>
	<div
		aria-hidden="true"
		class="pointer-events-none absolute inset-5.5 border border-ink-brand/15 sm:inset-10"
	></div>
	<span
		aria-hidden="true"
		class="pointer-events-none absolute top-4 left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-ink-brand sm:top-8"
	></span>
	<span
		aria-hidden="true"
		class="pointer-events-none absolute bottom-4 left-1/2 size-1.5 -translate-x-1/2 translate-y-1/2 rotate-45 bg-ink-brand sm:bottom-8"
	></span>

	<div class="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center px-2">
		<!-- Terracotta Wax Seal Monogram -->
		<div
			aria-hidden="true"
			class="error-seal relative grid size-20 place-items-center rounded-full text-surface shadow-md sm:size-22"
		>
			<svg viewBox="0 0 100 100" class="absolute inset-0 size-full">
				<circle
					cx="50"
					cy="50"
					r="44"
					fill="none"
					stroke="currentColor"
					stroke-opacity="0.55"
					stroke-width="1.25"
				/>
			</svg>
			<span class="relative font-editorial text-2xl leading-none italic sm:text-[1.65rem]">
				{initialGroom}<span class="mx-0.5 text-[0.8em] opacity-80">&amp;</span>{initialBride}
			</span>
		</div>

		<p
			class="mt-8 font-display text-xs font-semibold tracking-[0.26em] text-ink-brand uppercase sm:tracking-[0.34em]"
		>
			{eyebrow}
		</p>

		<h1
			class="mt-4 font-editorial text-[clamp(2.25rem,8vw,3.5rem)] leading-[1.06] font-normal text-ink-primary italic"
		>
			{headline}
		</h1>

		<span class="mt-6 block h-px w-24 bg-accent-cinnamon/75 sm:w-32" aria-hidden="true"></span>

		<p class="mt-6 max-w-md font-sans text-base leading-relaxed text-ink-secondary">
			{description}
		</p>

		<div class="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
			{#if isMaintenance}
				<button
					type="button"
					onclick={handleReload}
					data-testid="maintenance-reload-btn"
					class="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-ink-brand px-8 py-3 font-sans text-sm font-semibold tracking-wide text-surface transition-colors hover:bg-ink-primary sm:w-auto"
				>
					<span>Muat Ulang Halaman</span>
				</button>
			{:else}
				<a
					href={resolve('/')}
					class="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-ink-brand px-8 py-3 font-sans text-sm font-semibold tracking-wide text-surface transition-colors hover:bg-ink-primary sm:w-auto"
				>
					<Icon name="home" size={18} />
					<span>Kembali ke Undangan</span>
				</a>
			{/if}
		</div>

		<div class="mt-12 flex flex-col items-center gap-1 text-ink-secondary">
			<p class="font-display text-xs font-semibold tracking-[0.18em] uppercase">
				{COUPLE.groom.nickname} &amp; {COUPLE.bride.nickname}
			</p>
			<p class="font-sans text-sm font-medium">
				{EVENT.displayDate} · {EVENT.venue.city}
			</p>
		</div>
	</div>
</main>

<style>
	.error-seal {
		background: radial-gradient(circle at 35% 30%, #a65540 0%, #8e412e 55%, #6e2f20 100%);
		box-shadow:
			0 10px 24px -10px rgba(110, 47, 32, 0.65),
			inset 0 1px 0 rgba(255, 255, 255, 0.18);
	}
</style>
