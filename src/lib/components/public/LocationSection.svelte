<script lang="ts">
	/**
	 * #location — Venue address & map
	 * Pure CSS choreography (one-time IntersectionObserver reveal),
	 * compositor-only watermark parallax.
	 */
	import { EVENT } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import {
		liteMode,
		observeSectionLit,
		prefersReducedMotion
	} from '#lib/stores/performance.svelte.ts';

	const embedMapsUrl =
		'https://maps.google.com/maps?q=Jl.%20Nusa%20Kambangan%20No.162%2C%20Dauh%20Puri%20Kauh%2C%20Denpasar%2C%20Bali%2080113&t=&z=16&ie=UTF8&iwloc=&output=embed';

	let sectionEl = $state<HTMLElement | null>(null);
	let hasRevealed = $state(false);
	let isLit = $state(false);
	let reducedMotion = $state(false);

	const isLite = $derived(liteMode.active || reducedMotion);

	// Reveal once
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

	// Numeral illumination
	$effect(() => {
		if (typeof window === 'undefined' || !sectionEl) return;
		return observeSectionLit(sectionEl, (lit) => {
			isLit = lit;
		});
	});
</script>

<section
	bind:this={sectionEl}
	id="location"
	aria-labelledby="location-heading"
	data-revealed={hasRevealed ? 'true' : 'false'}
	data-lite={isLite ? 'true' : 'false'}
	class="location-section relative z-10 w-full overflow-clip px-6 py-24 sm:px-10 sm:py-32 lg:px-14"
>
	<!-- Watermark numeral, lit by the ribbon -->
	<div
		aria-hidden="true"
		class="location-watermark arch-watermark-numeral pointer-events-none absolute top-10 right-4 z-0 font-display text-[6rem] leading-none font-normal select-none sm:text-[12rem] lg:right-12 lg:text-[16rem] {isLit
			? 'is-lit'
			: ''}"
	>
		03
	</div>

	<div class="relative z-10 mx-auto max-w-5xl">
		<!-- Header -->
		<header class="flex flex-col items-center text-center">
			<p
				data-rv
				style="--d: 0ms;"
				class="font-display text-[10px] tracking-[0.5em] text-ink-brand uppercase sm:text-[11px]"
			>
				Lokasi
			</p>

			<h2
				id="location-heading"
				class="mt-6 font-editorial text-[clamp(2.5rem,9vw,4.5rem)] leading-[1.02] font-light text-ink-primary italic"
			>
				<span class="block overflow-hidden px-2 pb-2">
					<span data-rv-mask style="--d: 120ms;" class="block">Tempat kami menanti</span>
				</span>
			</h2>

			<span
				data-rv-line
				style="--d: 360ms;"
				class="mt-8 block h-px w-24 bg-accent-cinnamon/70 sm:w-40"
				aria-hidden="true"
			></span>
		</header>

		<!-- Address, letter-style -->
		<div class="mx-auto mt-16 flex max-w-2xl flex-col items-center text-center sm:mt-20">
			<p
				data-rv
				style="--d: 440ms;"
				class="font-display text-[10px] tracking-[0.4em] text-ink-brand uppercase sm:text-[11px]"
			>
				Denpasar Barat, Bali
			</p>

			<p
				data-rv
				style="--d: 540ms;"
				class="mt-6 font-editorial text-2xl leading-relaxed text-ink-primary sm:text-3xl"
			>
				{EVENT.venue.address}
			</p>

			<p
				data-rv
				style="--d: 640ms;"
				class="mt-4 font-editorial text-lg text-ink-secondary italic"
			>
				Pukul {EVENT.displayTime}
			</p>

			<div data-rv style="--d: 740ms;" class="mt-10">
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a
					href={EVENT.venue.mapsShortUrl}
					target="_blank"
					rel="external noopener noreferrer"
					data-testid="open-maps-btn"
					class="location-cta inline-flex min-h-12 items-center justify-center gap-3 border border-ink-brand px-8 py-3 font-display text-[11px] tracking-[0.4em] text-ink-brand uppercase transition-colors duration-500 hover:bg-ink-brand hover:text-surface focus-visible:bg-ink-brand focus-visible:text-surface"
				>
					<Icon name="map-location" size={14} />
					<span>Buka di Google Maps</span>
				</a>
			</div>
		</div>

		<!-- Map: single hairline frame, reserved aspect ratio (zero CLS) -->
		<div data-rv style="--d: 0ms;" class="mt-16 sm:mt-20">
			<div class="relative p-2 sm:p-3">
				<div
					aria-hidden="true"
					class="pointer-events-none absolute inset-0 border border-ink-brand/30"
				></div>
				<div class="map-frame-contain relative aspect-4/3 w-full overflow-hidden bg-subtle/40 sm:aspect-16/9">
					<iframe
						src={embedMapsUrl}
						width="800"
						height="450"
						title="Peta lokasi pernikahan di Jl. Nusa Kambangan No.162, Denpasar, Bali"
						loading="lazy"
						referrerpolicy="no-referrer-when-downgrade"
						class="location-map h-full w-full border-0"
					></iframe>
				</div>
			</div>
			<p class="mt-5 text-center font-editorial text-base text-ink-secondary/80 italic">
				Jl. Nusa Kambangan No. 162, Dauh Puri Kauh, Denpasar 80113
			</p>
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
	.location-section {
		--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
		--ease-editorial: cubic-bezier(0.19, 1, 0.22, 1);
	}

	/* ---------- Initial states -> data-revealed ---------- */
	.location-section [data-rv] {
		opacity: 0;
		transform: translate3d(0, 18px, 0);
		transition:
			transform 1s var(--ease-out) var(--d, 0ms),
			opacity 0.9s ease-out var(--d, 0ms);
	}
	.location-section[data-revealed='true'] [data-rv] {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.location-section [data-rv-mask] {
		opacity: 0.001;
		transform: translate3d(0, 108%, 0);
		transition:
			transform 1.2s var(--ease-editorial) var(--d, 0ms),
			opacity 0.6s ease-out var(--d, 0ms);
	}
	.location-section[data-revealed='true'] [data-rv-mask] {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.location-section [data-rv-line] {
		transform: scaleX(0);
		transform-origin: center;
		transition: transform 1.2s var(--ease-out) var(--d, 0ms);
	}
	.location-section[data-revealed='true'] [data-rv-line] {
		transform: scaleX(1);
	}

	/* ---------- Map tint: warm it toward the linen palette ---------- */
	.location-map {
		filter: sepia(0.18) saturate(0.85) contrast(0.97);
	}

	.location-cta:focus-visible {
		outline: 1px solid var(--ink-brand);
		outline-offset: 4px;
	}

	/* ---------- Watermark parallax (desktop, compositor only) ---------- */
	@supports (animation-timeline: view()) {
		@media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
			.location-section:not([data-lite='true']) {
				view-timeline-name: --location-stage;
				view-timeline-axis: block;
			}
			.location-section:not([data-lite='true']) .location-watermark {
				animation: location-watermark-scroll linear both;
				animation-timeline: --location-stage;
				animation-range: cover 0% cover 100%;
			}
		}
	}
	@keyframes location-watermark-scroll {
		from {
			translate: 0 8%;
		}
		to {
			translate: 0 -22%;
		}
	}

	/* ---------- Lite & reduced motion ---------- */
	.location-section[data-lite='true'] [data-rv],
	.location-section[data-lite='true'] [data-rv-mask],
	.location-section[data-lite='true'] [data-rv-line] {
		opacity: 1 !important;
		transform: none !important;
		transition: none !important;
	}

	@media (prefers-reduced-motion: reduce) {
		.location-section [data-rv],
		.location-section [data-rv-mask],
		.location-section [data-rv-line],
		.location-section .location-watermark {
			opacity: 1 !important;
			transform: none !important;
			translate: none !important;
			transition: none !important;
			animation: none !important;
		}
	}
</style>
