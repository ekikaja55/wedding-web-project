<!-- FooterSection.svelte -->
<script lang="ts">
	/**
	 * Footer — closing page. Pure CSS reveal (one-time IntersectionObserver).
	 */
	import { COUPLE, EVENT } from '#lib/constants.ts';
	import BotanicalArt from '#lib/components/icons/BotanicalArt.svelte';
	import { liteMode, prefersReducedMotion } from '#lib/stores/performance.svelte.ts';

	let footerEl = $state<HTMLElement | null>(null);
	let hasRevealed = $state(false);
	let reducedMotion = $state(false);

	const isLite = $derived(liteMode.active || reducedMotion);
	const initialGroom = $derived((COUPLE.groom.nickname ?? 'G').trim().charAt(0).toUpperCase());
	const initialBride = $derived((COUPLE.bride.nickname ?? 'B').trim().charAt(0).toUpperCase());

	$effect(() => {
		if (typeof window === 'undefined' || !footerEl) return;
		reducedMotion = prefersReducedMotion();

		if (hasRevealed) return;
		if (typeof IntersectionObserver === 'undefined') {
			hasRevealed = true;
			return;
		}

		const io = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					hasRevealed = true;
					io.disconnect();
				}
			},
			{ rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
		);
		io.observe(footerEl);
		return () => io.disconnect();
	});
</script>

<footer
	bind:this={footerEl}
	data-revealed={hasRevealed ? 'true' : 'false'}
	data-lite={isLite ? 'true' : 'false'}
	aria-label="Penutup undangan"
	class="footer-section relative z-10 w-full overflow-clip px-6 pt-24 pb-32 text-center sm:px-10 sm:pt-32 md:pb-24 lg:px-14"
>
	<div class="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
		<div data-rv style="--d: 0ms;" class="text-accent-cinnamon/60" aria-hidden="true">
			<BotanicalArt variant="floral-stem" size={56} />
		</div>

		<p
			data-rv
			style="--d: 120ms;"
			class="mt-8 max-w-lg font-editorial text-[clamp(1.75rem,6vw,2.75rem)] leading-snug font-light text-ink-primary italic"
		>
			Terima kasih atas doa restu dan kehadiran Anda
		</p>

		<span
			data-rv-line
			style="--d: 300ms;"
			class="mt-8 block h-px w-24 bg-accent-cinnamon/70 sm:w-40"
			aria-hidden="true"
		></span>

		<!-- Monogram ring -->
		<div
			data-rv
			style="--d: 420ms;"
			class="mt-12 grid size-24 place-items-center rounded-full border border-ink-brand/35 sm:size-28"
			aria-hidden="true"
		>
			<span class="font-editorial text-3xl text-ink-brand italic sm:text-4xl">
				{initialGroom}<span class="mx-0.5 text-[0.8em] opacity-70">&amp;</span>{initialBride}
			</span>
		</div>

		<div
			data-rv
			style="--d: 520ms;"
			class="mt-8 flex flex-col items-center gap-1.5 font-display text-[10px] tracking-[0.18em] text-ink-secondary uppercase sm:flex-row sm:gap-3 sm:text-xs sm:tracking-[0.28em]"
		>
			<span class="whitespace-nowrap">{COUPLE.groom.fullName}</span>
			<span class="hidden text-accent-cinnamon sm:inline" aria-hidden="true">·</span>
			<span class="whitespace-nowrap">{COUPLE.bride.fullName}</span>
		</div>

		<p
			data-rv
			style="--d: 620ms;"
			class="mt-4 font-editorial text-lg text-ink-secondary italic sm:text-xl"
		>
			{EVENT.displayDate}
			<span class="mx-2 text-accent-cinnamon" aria-hidden="true">·</span>
			{EVENT.venue.city}
		</p>

		<p
			data-rv
			style="--d: 720ms;"
			class="mt-16 font-editorial text-sm text-ink-secondary/70 italic"
		>
			Dengan penuh cinta, kami sekeluarga.
		</p>
	</div>
</footer>

<style>
	.footer-section {
		--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
	}

	.footer-section [data-rv] {
		opacity: 0;
		transform: translate3d(0, 18px, 0);
		transition:
			transform 1s var(--ease-out) var(--d, 0ms),
			opacity 0.9s ease-out var(--d, 0ms);
	}
	.footer-section[data-revealed='true'] [data-rv] {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.footer-section [data-rv-line] {
		transform: scaleX(0);
		transform-origin: center;
		transition: transform 1.2s var(--ease-out) var(--d, 0ms);
	}
	.footer-section[data-revealed='true'] [data-rv-line] {
		transform: scaleX(1);
	}

	.footer-section[data-lite='true'] [data-rv],
	.footer-section[data-lite='true'] [data-rv-line] {
		opacity: 1 !important;
		transform: none !important;
		transition: none !important;
	}

	@media (prefers-reduced-motion: reduce) {
		.footer-section [data-rv],
		.footer-section [data-rv-line] {
			opacity: 1 !important;
			transform: none !important;
			transition: none !important;
		}
	}
</style>
