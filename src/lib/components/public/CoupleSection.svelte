<script lang="ts">
	/**
	 * #couple — Verse & Couple Lineage
	 * Pure CSS choreography triggered once by IntersectionObserver.
	 * Watermark numeral parallax is compositor-only (CSS scroll-driven, desktop).
	 */
	import { COUPLE, QURAN_VERSE } from '#lib/constants.ts';
	import BotanicalArt from '#lib/components/icons/BotanicalArt.svelte';
	import {
		liteMode,
		observeSectionLit,
		prefersReducedMotion
	} from '#lib/stores/performance.svelte.ts';

	let sectionEl = $state<HTMLElement | null>(null);
	let hasRevealed = $state(false);
	let isLit = $state(false);
	let reducedMotion = $state(false);

	const isLite = $derived(liteMode.active || reducedMotion);

	// 1. Reveal once when the section approaches the viewport
	$effect(() => {
		if (typeof window === 'undefined' || !sectionEl) return;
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
			{ rootMargin: '0px 0px -12% 0px', threshold: 0.05 }
		);
		io.observe(sectionEl);
		return () => io.disconnect();
	});

	// 2. Numeral illumination when the ribbon reaches this section
	$effect(() => {
		if (typeof window === 'undefined' || !sectionEl) return;
		return observeSectionLit(sectionEl, (lit) => {
			isLit = lit;
		});
	});
</script>

<section
	bind:this={sectionEl}
	id="couple"
	aria-labelledby="couple-heading"
	data-revealed={hasRevealed ? 'true' : 'false'}
	data-lite={isLite ? 'true' : 'false'}
	class="couple-section relative z-10 w-full overflow-clip px-6 py-24 sm:px-10 sm:py-32 lg:px-14"
>
	<!-- Watermark numeral, lit by the ribbon -->
	<div
		aria-hidden="true"
		class="couple-watermark arch-watermark-numeral pointer-events-none absolute top-10 right-4 z-0 font-display text-[6rem] leading-none font-normal select-none sm:text-[12rem] lg:right-12 lg:text-[16rem] {isLit
			? 'is-lit'
			: ''}"
	>
		01
	</div>

	<div class="relative z-10 mx-auto max-w-5xl">
		<!-- Header -->
		<header class="flex flex-col items-center text-center">
			<p
				data-rv
				style="--d: 0ms;"
				class="font-display text-[10px] tracking-[0.5em] text-ink-brand uppercase sm:text-[11px]"
			>
				Mempelai
			</p>

			<h2
				id="couple-heading"
				class="mt-6 font-editorial text-[clamp(2.5rem,9vw,4.5rem)] leading-[1.02] font-light text-ink-primary italic"
			>
				<span class="block overflow-hidden px-2 pb-2">
					<span data-rv-mask style="--d: 120ms;" class="block">Dua insan, satu ikatan</span>
				</span>
			</h2>

			<span
				data-rv-line
				style="--d: 360ms;"
				class="mt-8 block h-px w-24 bg-accent-cinnamon/70 sm:w-40"
				aria-hidden="true"
			></span>
		</header>

		<!-- Verse: no card, just type -->
		<figure class="mx-auto mt-16 flex max-w-3xl flex-col items-center text-center sm:mt-20">
			<div
				data-rv
				style="--d: 420ms;"
				class="text-accent-cinnamon/60"
				aria-hidden="true"
			>
				<BotanicalArt variant="floral-stem" size={64} />
			</div>

			<p
				data-rv
				style="--d: 500ms;"
				lang="ar"
				dir="rtl"
				class="font-arabic-sacred mt-8 text-[1.75rem] leading-[2.1] text-ink-primary sm:text-3xl lg:text-4xl"
			>
				{QURAN_VERSE.arabic}
			</p>

			<blockquote
				data-rv
				style="--d: 620ms;"
				class="mt-8 font-editorial text-xl leading-relaxed text-ink-secondary italic sm:text-2xl"
			>
				&ldquo;{QURAN_VERSE.translation}&rdquo;
			</blockquote>

			<figcaption
				data-rv
				style="--d: 720ms;"
				class="mt-6 font-display text-[10px] tracking-[0.4em] text-ink-brand uppercase sm:text-[11px]"
			>
				{QURAN_VERSE.reference}
			</figcaption>
		</figure>

		<!-- Couple -->
		<div
			class="mt-24 grid grid-cols-1 items-start gap-y-10 sm:mt-32 lg:grid-cols-[1fr_auto_1fr] lg:gap-x-12"
		>
			<!-- Groom -->
			<article data-rv style="--d: 0ms;" class="couple-person relative text-center lg:text-right">
				<span
					aria-hidden="true"
					class="couple-ghost pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 font-editorial text-[9rem] leading-none text-ink-brand/[0.06] italic select-none sm:text-[12rem] lg:right-0 lg:left-auto lg:translate-x-0"
				>
					{COUPLE.groom.initial}
				</span>

				<div class="relative">
					<p class="font-display text-[10px] tracking-[0.4em] text-ink-brand uppercase sm:text-[11px]">
						Mempelai Pria
					</p>
					<h3
						class="mt-5 font-editorial text-4xl leading-[1.08] font-light text-ink-primary italic sm:text-5xl"
					>
						{COUPLE.groom.fullName}
					</h3>
					<span
						class="mx-auto mt-6 block h-px w-12 bg-accent-cinnamon/70 lg:mr-0 lg:ml-auto"
						aria-hidden="true"
					></span>
					<p class="mt-6 font-editorial text-lg leading-relaxed text-ink-secondary sm:text-xl">
						<span class="italic">Putra kedua dari</span><br />
						{COUPLE.groom.lineage}
					</p>
					<p class="mt-3 font-display text-[10px] tracking-[0.28em] text-ink-secondary/80 uppercase">
						Keluarga Bapak Suparmin
					</p>
				</div>
			</article>

			<!-- Axis -->
			<div
				data-rv
				style="--d: 160ms;"
				class="flex flex-row items-center justify-center gap-5 lg:h-full lg:flex-col lg:gap-6 lg:pt-6"
				aria-hidden="true"
			>
				<span class="h-px w-14 bg-ink-brand/25 lg:h-24 lg:w-px"></span>
				<span class="font-editorial text-4xl text-ink-brand italic sm:text-5xl">&amp;</span>
				<span class="h-px w-14 bg-ink-brand/25 lg:h-24 lg:w-px"></span>
			</div>

			<!-- Bride (sits lower on desktop) -->
			<article
				data-rv
				style="--d: 240ms;"
				class="couple-person relative text-center lg:mt-24 lg:text-left"
			>
				<span
					aria-hidden="true"
					class="couple-ghost pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 font-editorial text-[9rem] leading-none text-ink-brand/[0.06] italic select-none sm:text-[12rem] lg:right-auto lg:left-0 lg:translate-x-0"
				>
					{COUPLE.bride.initial}
				</span>

				<div class="relative">
					<p class="font-display text-[10px] tracking-[0.4em] text-ink-brand uppercase sm:text-[11px]">
						Mempelai Wanita
					</p>
					<h3
						class="mt-5 font-editorial text-4xl leading-[1.08] font-light text-ink-primary italic sm:text-5xl"
					>
						{COUPLE.bride.fullName}
					</h3>
					<span
						class="mx-auto mt-6 block h-px w-12 bg-accent-cinnamon/70 lg:mr-auto lg:ml-0"
						aria-hidden="true"
					></span>
					<p class="mt-6 font-editorial text-lg leading-relaxed text-ink-secondary sm:text-xl">
						<span class="italic">Putri pertama dari</span><br />
						{COUPLE.bride.lineage}
					</p>
					<p class="mt-3 font-display text-[10px] tracking-[0.28em] text-ink-secondary/80 uppercase">
						Keluarga Bapak Ahmad Fauzi
					</p>
				</div>
			</article>
		</div>
	</div>

	<!-- Closing hairline -->
	<span
		data-rv-line
		style="--d: 0ms;"
		class="absolute inset-x-6 bottom-0 block h-px bg-ink-brand/20 sm:inset-x-10 lg:inset-x-14"
		aria-hidden="true"
	></span>
</section>

<style>
	.couple-section {
		--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
		--ease-editorial: cubic-bezier(0.19, 1, 0.22, 1);
	}

	/* ---------- Initial states -> data-revealed ---------- */
	.couple-section [data-rv] {
		opacity: 0;
		transform: translate3d(0, 18px, 0);
		transition:
			transform 1s var(--ease-out) var(--d, 0ms),
			opacity 0.9s ease-out var(--d, 0ms);
	}
	.couple-section[data-revealed='true'] [data-rv] {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.couple-section [data-rv-mask] {
		opacity: 0.001;
		transform: translate3d(0, 108%, 0);
		transition:
			transform 1.2s var(--ease-editorial) var(--d, 0ms),
			opacity 0.6s ease-out var(--d, 0ms);
	}
	.couple-section[data-revealed='true'] [data-rv-mask] {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.couple-section [data-rv-line] {
		transform: scaleX(0);
		transform-origin: center;
		transition: transform 1.2s var(--ease-out) var(--d, 0ms);
	}
	.couple-section[data-revealed='true'] [data-rv-line] {
		transform: scaleX(1);
	}

	/* ---------- Watermark parallax (desktop, compositor only) ---------- */
	@supports (animation-timeline: view()) {
		@media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
			.couple-section:not([data-lite='true']) {
				view-timeline-name: --couple-stage;
				view-timeline-axis: block;
			}
			.couple-section:not([data-lite='true']) .couple-watermark {
				animation: couple-watermark-scroll linear both;
				animation-timeline: --couple-stage;
				animation-range: cover 0% cover 100%;
			}
			.couple-section:not([data-lite='true']) .couple-ghost {
				animation: couple-ghost-scroll linear both;
				animation-timeline: --couple-stage;
				animation-range: cover 20% cover 80%;
			}
		}
	}
	@keyframes couple-watermark-scroll {
		from {
			translate: 0 8%;
		}
		to {
			translate: 0 -22%;
		}
	}
	@keyframes couple-ghost-scroll {
		from {
			translate: 0 14px;
		}
		to {
			translate: 0 -14px;
		}
	}

	/* ---------- Lite & reduced motion: instant final state ---------- */
	.couple-section[data-lite='true'] [data-rv],
	.couple-section[data-lite='true'] [data-rv-mask],
	.couple-section[data-lite='true'] [data-rv-line] {
		opacity: 1 !important;
		transform: none !important;
		transition: none !important;
	}

	@media (prefers-reduced-motion: reduce) {
		.couple-section [data-rv],
		.couple-section [data-rv-mask],
		.couple-section [data-rv-line],
		.couple-section .couple-watermark,
		.couple-section .couple-ghost {
			opacity: 1 !important;
			transform: none !important;
			translate: none !important;
			transition: none !important;
			animation: none !important;
		}
	}
</style>
