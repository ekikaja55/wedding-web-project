<script lang="ts">
	/**
	 * #location — Architectural Venue Card & Google Maps Preview
	 * Features scroll-activated "03" numeral illumination, split-mask heading reveal,
	 * self-drawing structural hairline, and blueprint card unfold.
	 */
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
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
	let watermarkEl = $state<HTMLElement | null>(null);
	let headingMaskEl = $state<HTMLElement | null>(null);
	let headerLineEl = $state<HTMLElement | null>(null);
	let addressCardEl = $state<HTMLElement | null>(null);
	let mapCardEl = $state<HTMLElement | null>(null);
	let isLit = $state(false);

	$effect(() => {
		if (typeof window === 'undefined' || !sectionEl) return;
		if (liteMode.active || prefersReducedMotion()) {
			return observeSectionLit(sectionEl, (lit) => {
				isLit = lit;
			});
		}

		gsap.registerPlugin(ScrollTrigger);

		const ctx = gsap.context(() => {
			// 1. Scroll-Ribbon Reached Section -> Soft Tint "03" Numeral & Pill
			ScrollTrigger.create({
				trigger: sectionEl,
				start: 'top 64%',
				end: 'bottom 36%',
				onEnter: () => {
					isLit = true;
				},
				onEnterBack: () => {
					isLit = true;
				},
				onLeave: () => {
					isLit = false;
				},
				onLeaveBack: () => {
					isLit = false;
				}
			});

			if (watermarkEl) {
				gsap.fromTo(
					watermarkEl,
					{ yPercent: 18 },
					{
						yPercent: -32,
						ease: 'none',
						scrollTrigger: {
							trigger: sectionEl,
							start: 'top bottom',
							end: 'bottom top',
							scrub: 0.6
						}
					}
				);
			}

			if (headingMaskEl) {
				gsap.fromTo(
					headingMaskEl,
					{ yPercent: 110 },
					{
						yPercent: 0,
						duration: 0.95,
						ease: 'power4.out',
						scrollTrigger: {
							trigger: sectionEl,
							start: 'top 84%',
							toggleActions: 'play none none reverse'
						}
					}
				);
			}

			if (headerLineEl) {
				gsap.fromTo(
					headerLineEl,
					{ scaleX: 0, transformOrigin: 'left center' },
					{
						scaleX: 1,
						duration: 1.0,
						ease: 'expo.out',
						scrollTrigger: {
							trigger: sectionEl,
							start: 'top 84%',
							toggleActions: 'play none none reverse'
						}
					}
				);
			}

			if (addressCardEl) {
				gsap.fromTo(
					addressCardEl,
					{ x: -28, y: 28, opacity: 0 },
					{
						x: 0,
						y: 0,
						opacity: 1,
						duration: 0.78,
						ease: 'power3.out',
						scrollTrigger: {
							trigger: addressCardEl,
							start: 'top 86%',
							toggleActions: 'play none none reverse'
						}
					}
				);
			}

			if (mapCardEl) {
				gsap.fromTo(
					mapCardEl,
					{ x: 28, y: 28, opacity: 0, scale: 0.97 },
					{
						x: 0,
						y: 0,
						opacity: 1,
						scale: 1,
						duration: 0.82,
						ease: 'power3.out',
						scrollTrigger: {
							trigger: mapCardEl,
							start: 'top 86%',
							toggleActions: 'play none none reverse'
						}
					}
				);
			}
		}, sectionEl);

		return () => ctx.revert();
	});
</script>

<section
	bind:this={sectionEl}
	id="location"
	aria-labelledby="location-heading"
	class="relative z-10 w-full overflow-hidden border-b border-ink-brand/30 px-4 py-16 sm:px-8 sm:py-24 lg:px-14"
>
	<!-- Scroll-Ribbon Activated Soft Watermark Numeral (03) -->
	<div
		bind:this={watermarkEl}
		aria-hidden="true"
		class="arch-watermark-numeral pointer-events-none absolute top-12 right-4 z-0 font-display-title text-[5.5rem] leading-none font-normal select-none sm:text-[12rem] lg:right-12 lg:text-[16.5rem] {isLit
			? 'is-lit'
			: ''}"
	>
		03
	</div>

	<div class="relative z-10 mx-auto max-w-6xl">
		<!-- Section Header Bar with Split-Mask Reveal & Self-Drawing Hairline -->
		<div class="flex flex-col justify-between gap-3 pb-5 sm:flex-row sm:items-end">
			<div>
				<span class="arch-section-pill font-mono-tabular text-xs font-bold tracking-[0.22em] text-ink-brand uppercase sm:text-[13px] {isLit ? 'is-lit' : ''}">
					<span>03 / VENUE &amp; DIRECTION</span>
				</span>
				<h2
					id="location-heading"
					class="mt-3 overflow-hidden font-display-title text-3xl font-semibold text-ink-primary sm:text-4xl lg:text-[2.65rem]"
				>
					<span bind:this={headingMaskEl} class="block">
						Lokasi &amp; Peta Navigasi
					</span>
				</h2>
			</div>
			<p class="font-editorial-italic text-xl font-medium text-ink-secondary sm:text-2xl">
				Panduan perjalanan menuju lokasi acara di Kota Denpasar, Bali
			</p>
		</div>
		<div bind:this={headerLineEl} class="h-px w-full bg-ink-brand/35" aria-hidden="true"></div>

		<div class="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
			<!-- Left 5 Cols: Venue Address Detail Card -->
			<div
				bind:this={addressCardEl}
				class="arch-card arch-card-offset flex flex-col justify-between border-ink-brand/35 p-6 sm:p-8 lg:col-span-5"
			>
				<div>
					<div class="inline-flex items-center gap-2 border border-ink-brand/40 bg-subtle/65 px-3.5 py-1.5">
						<Icon name="map-location" size={17} class="text-ink-brand" />
						<span class="font-mono-tabular text-xs font-semibold tracking-[0.18em] text-ink-primary uppercase sm:text-[13px]">
							DENPASAR BARAT, BALI
						</span>
					</div>

					<h3 class="mt-5 font-display-title text-2xl font-semibold text-ink-primary sm:text-3xl">
						Alamat Lengkap Lokasi
					</h3>

					<p class="mt-3 text-base leading-relaxed font-medium text-ink-primary sm:text-lg">
						{EVENT.venue.address}
					</p>

					<div class="mt-6 divide-y divide-ink-brand/20 border-t border-ink-brand/25 pt-2 text-[13px] text-ink-secondary sm:text-sm">
						<div class="grid grid-cols-[7.75rem_minmax(0,1fr)] items-baseline gap-x-3 py-3 sm:grid-cols-[9.25rem_minmax(0,1fr)]">
							<span class="font-mono-tabular text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap text-ink-brand uppercase sm:text-xs sm:tracking-[0.16em]">
								Kecamatan
							</span>
							<span class="text-right leading-snug font-semibold text-ink-primary">Denpasar Barat</span>
						</div>
						<div class="grid grid-cols-[7.75rem_minmax(0,1fr)] items-baseline gap-x-3 py-3 sm:grid-cols-[9.25rem_minmax(0,1fr)]">
							<span class="font-mono-tabular text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap text-ink-brand uppercase sm:text-xs sm:tracking-[0.16em]">
								Kota / Provinsi
							</span>
							<span class="text-right leading-snug font-semibold text-ink-primary">Kota Denpasar, Bali 80113</span>
						</div>
						<div class="grid grid-cols-[7.75rem_minmax(0,1fr)] items-baseline gap-x-3 py-3 sm:grid-cols-[9.25rem_minmax(0,1fr)]">
							<span class="font-mono-tabular text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap text-ink-brand uppercase sm:text-xs sm:tracking-[0.16em]">
								Waktu Mulai
							</span>
							<span class="text-right leading-snug font-mono-tabular font-semibold text-ink-brand">09:00 WITA</span>
						</div>
					</div>
				</div>

				<div class="mt-8 border-t border-ink-brand/25 pt-5">
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a
						href={EVENT.venue.mapsShortUrl}
						target="_blank"
						rel="external noopener noreferrer"
						data-testid="open-maps-btn"
						class="inline-flex min-h-12 w-full items-center justify-center gap-2.5 bg-ink-brand px-5 py-3.5 text-sm font-semibold tracking-[0.16em] text-surface uppercase transition-colors hover:bg-ink-primary"
					>
						<Icon name="map-location" size={19} />
						<span>Buka di Google Maps</span>
						<Icon name="share-box" size={16} />
					</a>
				</div>
			</div>

			<!-- Right 7 Cols: Reserved-Space Map Preview Frame (Zero CLS) -->
			<div
				bind:this={mapCardEl}
				class="arch-card relative flex flex-col overflow-hidden border-ink-brand/35 p-3.5 sm:p-5 lg:col-span-7"
			>
				<div class="mb-3 flex items-center justify-between gap-2 border-b border-ink-brand/25 px-1 pb-2.5">
					<span class="min-w-0 font-mono-tabular text-[11px] font-semibold tracking-[0.14em] whitespace-nowrap text-ink-brand uppercase sm:text-[13px] sm:tracking-[0.2em]">
						INTERACTIVE MAP PREVIEW
					</span>
					<span class="shrink-0 font-mono-tabular text-[11px] font-semibold whitespace-nowrap text-ink-sage sm:text-xs">
						80113 / BALI
					</span>
				</div>

				<div class="map-frame-contain relative aspect-16/10 w-full flex-1 overflow-hidden border border-ink-brand/35 bg-subtle/40">
					<iframe
						src={embedMapsUrl}
						width="800"
						height="500"
						title="Peta lokasi pernikahan Alkindi dan Jilan di Jl. Nusa Kambangan No.162, Denpasar, Bali"
						loading="lazy"
						referrerpolicy="no-referrer-when-downgrade"
						class="h-full w-full border-0"
					></iframe>
				</div>
			</div>
		</div>
	</div>
</section>
