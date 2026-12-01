<script lang="ts">
	/**
	 * #couple — Sacred Verse (QS. Ar-Rum: 21) & Couple Lineage
	 * Features scroll-activated "01" numeral illumination when the ScrollRibbon reaches
	 * this section, split-mask heading reveal, self-drawing hairlines, and 3D card micro-tilt.
	 */
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import { COUPLE, QURAN_VERSE } from '#lib/constants.ts';
	import BotanicalArt from '#lib/components/icons/BotanicalArt.svelte';
	import Icon from '#lib/components/icons/Icon.svelte';
	import {
		liteMode,
		observeSectionLit,
		prefersReducedMotion
	} from '#lib/stores/performance.svelte.ts';

	let sectionEl = $state<HTMLElement | null>(null);
	let watermarkEl = $state<HTMLElement | null>(null);
	let headerLineEl = $state<HTMLElement | null>(null);
	let headingMaskEl = $state<HTMLElement | null>(null);
	let verseCardEl = $state<HTMLElement | null>(null);
	let groomCardEl = $state<HTMLElement | null>(null);
	let brideCardEl = $state<HTMLElement | null>(null);
	let axisConnectorEl = $state<HTMLElement | null>(null);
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
			// 1. Scroll-Ribbon Reached Section -> Soft Tint "01" Numeral & Pill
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

			// 2. Continuous Scroll-Scrubbed Watermark Numeral Parallax
			if (watermarkEl) {
				gsap.fromTo(
					watermarkEl,
					{ yPercent: 18 },
					{
						yPercent: -34,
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

			// 3. Split-Mask Section Heading & Self-Drawing Hairline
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

			// 4. Sacred Verse Card Unfold
			if (verseCardEl) {
				gsap.fromTo(
					verseCardEl,
					{ y: 40, opacity: 0, scale: 0.97 },
					{
						y: 0,
						opacity: 1,
						scale: 1,
						duration: 0.85,
						ease: 'power3.out',
						scrollTrigger: {
							trigger: verseCardEl,
							start: 'top 88%',
							toggleActions: 'play none none reverse'
						}
					}
				);
			}

			// 5. Groom & Bride Cards Entrance
			if (groomCardEl) {
				gsap.fromTo(
					groomCardEl,
					{ x: -32, y: 36, opacity: 0 },
					{
						x: 0,
						y: 0,
						opacity: 1,
						duration: 0.8,
						ease: 'power3.out',
						scrollTrigger: {
							trigger: groomCardEl,
							start: 'top 88%',
							toggleActions: 'play none none reverse'
						}
					}
				);
			}

			if (axisConnectorEl) {
				gsap.fromTo(
					axisConnectorEl,
					{ scaleY: 0.2, opacity: 0 },
					{
						scaleY: 1,
						opacity: 1,
						duration: 0.75,
						ease: 'expo.out',
						scrollTrigger: {
							trigger: axisConnectorEl,
							start: 'top 88%',
							toggleActions: 'play none none reverse'
						}
					}
				);
			}

			if (brideCardEl) {
				gsap.fromTo(
					brideCardEl,
					{ x: 32, y: 44, opacity: 0 },
					{
						x: 0,
						y: 0,
						opacity: 1,
						duration: 0.85,
						ease: 'power3.out',
						scrollTrigger: {
							trigger: brideCardEl,
							start: 'top 88%',
							toggleActions: 'play none none reverse'
						}
					}
				);
			}
		}, sectionEl);

		return () => ctx.revert();
	});

	function handleCardTilt(event: PointerEvent, targetEl: HTMLElement | null) {
		if (
			!targetEl ||
			typeof window === 'undefined' ||
			liteMode.active ||
			prefersReducedMotion() ||
			window.innerWidth < 1024
		) {
			return;
		}
		const rect = targetEl.getBoundingClientRect();
		const relX = (event.clientX - rect.left) / rect.width - 0.5;
		const relY = (event.clientY - rect.top) / rect.height - 0.5;
		gsap.to(targetEl, {
			rotateY: relX * 6,
			rotateX: -relY * 6,
			transformPerspective: 900,
			duration: 0.38,
			ease: 'power2.out',
			overwrite: 'auto'
		});
	}

	function resetCardTilt(targetEl: HTMLElement | null) {
		if (!targetEl) return;
		gsap.to(targetEl, {
			rotateY: 0,
			rotateX: 0,
			duration: 0.55,
			ease: 'power3.out',
			overwrite: 'auto'
		});
	}
</script>

<section
	bind:this={sectionEl}
	id="couple"
	aria-labelledby="couple-heading"
	class="relative z-10 w-full overflow-hidden border-b border-ink-brand/30 px-4 py-16 sm:px-8 sm:py-24 lg:px-14"
>
	<!-- Scroll-Ribbon Activated Soft Watermark Numeral (01) -->
	<div
		bind:this={watermarkEl}
		aria-hidden="true"
		class="arch-watermark-numeral pointer-events-none absolute top-12 right-4 z-0 font-display-title text-[5.5rem] leading-none font-normal select-none sm:text-[12rem] lg:right-12 lg:text-[16.5rem] {isLit
			? 'is-lit'
			: ''}"
	>
		01
	</div>

	<div class="relative z-10 mx-auto max-w-6xl">
		<!-- Section Header Bar with Split-Mask Reveal & Self-Drawing Hairline -->
		<div class="flex flex-col justify-between gap-3 pb-5 sm:flex-row sm:items-end">
			<div>
				<span class="arch-section-pill font-mono-tabular text-xs font-bold tracking-[0.22em] text-ink-brand uppercase sm:text-[13px] {isLit ? 'is-lit' : ''}">
					<span>01 / THE UNION</span>
				</span>
				<h2
					id="couple-heading"
					class="mt-3 overflow-hidden font-display-title text-3xl font-semibold text-ink-primary sm:text-4xl lg:text-[2.65rem]"
				>
					<span bind:this={headingMaskEl} class="block">
						Mempelai &amp; Silsilah Keluarga
					</span>
				</h2>
			</div>
			<p class="font-editorial-italic text-xl font-medium text-ink-secondary sm:text-2xl">
				Dua insan yang dipertemukan dalam satu ikatan suci
			</p>
		</div>
		<div bind:this={headerLineEl} class="h-px w-full bg-ink-brand/35" aria-hidden="true"></div>

		<!-- Sacred Verse Callout Card (QS. Ar-Rum: 21 on Powder Petal #E6CEBC with Deep Espresso #241610 ink = 11.63:1 AAA) -->
		<div
			bind:this={verseCardEl}
			class="relative mt-10 overflow-hidden border border-ink-brand/35 bg-subtle/75 p-6 sm:p-10 lg:p-12"
		>
			<div class="pointer-events-none absolute -right-4 -bottom-6 text-ink-brand/15">
				<BotanicalArt variant="floral-stem" size={172} />
			</div>

			<div class="relative z-10 mx-auto max-w-4xl text-center">
				<div class="inline-flex items-center gap-2 border border-ink-brand/40 bg-surface px-3.5 py-1.5">
					<Icon name="heart" size={15} class="text-ink-brand" />
					<span class="font-mono-tabular text-xs font-semibold tracking-[0.2em] text-ink-brand uppercase sm:text-[13px]">
						{QURAN_VERSE.reference}
					</span>
				</div>

				<p
					lang="ar"
					dir="rtl"
					class="font-arabic-sacred mt-6 text-[1.75rem] font-bold text-ink-primary sm:text-3xl lg:text-4xl"
				>
					{QURAN_VERSE.arabic}
				</p>

				<div class="mx-auto my-5 h-0.5 w-20 bg-accent-cinnamon" aria-hidden="true"></div>

				<p class="font-editorial-italic text-xl leading-relaxed font-medium text-ink-primary sm:text-2xl">
					&ldquo;{QURAN_VERSE.translation}&rdquo;
				</p>
			</div>
		</div>

		<!-- Asymmetric Staggered Couple Cards -->
		<div class="relative mt-12 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-6">
			<!-- Groom Card (Cols 1-5) -->
			<article
				bind:this={groomCardEl}
				onpointermove={(e) => handleCardTilt(e, groomCardEl)}
				onpointerleave={() => resetCardTilt(groomCardEl)}
				class="arch-card arch-card-offset group relative flex flex-col justify-between border-ink-brand/35 p-6 sm:p-8 lg:col-span-5"
			>
				<div class="flex items-center justify-between border-b border-ink-brand/25 pb-4">
					<span class="font-mono-tabular text-xs font-semibold tracking-[0.2em] text-ink-brand uppercase sm:text-[13px]">
						MEMPELAI PRIA
					</span>
					<span class="font-display-title text-2xl font-semibold text-ink-brand">
						{COUPLE.groom.initial}
					</span>
				</div>

				<div class="my-6">
					<p class="font-mono-tabular text-xs font-semibold tracking-[0.2em] text-ink-sage uppercase sm:text-[13px]">
						Kindi
					</p>
					<h3 class="mt-1.5 font-display-title text-[1.8rem] leading-snug font-semibold text-ink-primary sm:text-3xl">
						{COUPLE.groom.fullName}
					</h3>
					<div class="mt-4 h-0.5 w-14 bg-accent-cinnamon" aria-hidden="true"></div>
					<p class="mt-4 text-base leading-relaxed font-medium text-ink-primary sm:text-[17px]">
						{COUPLE.groom.lineage}
					</p>
				</div>

				<div class="flex items-center justify-between border-t border-ink-brand/25 pt-3.5 text-xs font-semibold text-ink-secondary sm:text-[13px]">
					<span class="font-mono-tabular tracking-[0.16em] text-ink-primary uppercase">Putra Kedua</span>
					<span class="font-editorial-italic text-base font-semibold text-ink-brand">Keluarga Bapak Suparmin</span>
				</div>
			</article>

			<!-- Center Architectural Axis Connector (Cols 6-7, Exact Midpoint on Mobile) -->
			<div
				bind:this={axisConnectorEl}
				class="relative flex flex-col items-center justify-center pt-1.5 lg:col-span-2 lg:pt-0"
				aria-hidden="true"
			>
				<div class="h-5 w-px bg-ink-brand/35 lg:h-full"></div>
				<div class="relative z-10 flex h-16 w-16 items-center justify-center border-2 border-ink-brand bg-surface font-editorial-italic text-3xl font-semibold text-ink-brand shadow-xs">
					&amp;
				</div>
				<div class="mt-2 hidden text-accent-cinnamon/65 lg:block">
					<BotanicalArt variant="rose-boutonniere" size={82} />
				</div>
				<div class="h-5 w-px bg-ink-brand/35 lg:h-full"></div>
			</div>

			<!-- Bride Card (Cols 8-12, staggered vertically on desktop) -->
			<article
				bind:this={brideCardEl}
				onpointermove={(e) => handleCardTilt(e, brideCardEl)}
				onpointerleave={() => resetCardTilt(brideCardEl)}
				class="arch-card arch-card-offset group relative flex flex-col justify-between border-ink-brand/35 p-6 sm:p-8 lg:col-span-5 lg:mt-10"
			>
				<div class="flex items-center justify-between border-b border-ink-brand/25 pb-4">
					<span class="font-mono-tabular text-xs font-semibold tracking-[0.2em] text-ink-brand uppercase sm:text-[13px]">
						MEMPELAI WANITA
					</span>
					<span class="font-display-title text-2xl font-semibold text-ink-brand">
						{COUPLE.bride.initial}
					</span>
				</div>

				<div class="my-6">
					<p class="font-mono-tabular text-xs font-semibold tracking-[0.2em] text-ink-sage uppercase sm:text-[13px]">
						{COUPLE.bride.nickname}
					</p>
					<h3 class="mt-1.5 font-display-title text-[1.8rem] leading-snug font-semibold text-ink-primary sm:text-3xl">
						{COUPLE.bride.fullName}
					</h3>
					<div class="mt-4 h-0.5 w-14 bg-accent-cinnamon" aria-hidden="true"></div>
					<p class="mt-4 text-base leading-relaxed font-medium text-ink-primary sm:text-[17px]">
						{COUPLE.bride.lineage}
					</p>
				</div>

				<div class="flex items-center justify-between border-t border-ink-brand/25 pt-3.5 text-xs font-semibold text-ink-secondary sm:text-[13px]">
					<span class="font-mono-tabular tracking-[0.16em] text-ink-primary uppercase">Putri Pertama</span>
					<span class="font-editorial-italic text-base font-semibold text-ink-brand">Keluarga Bapak Ahmad Fauzi</span>
				</div>
			</article>
		</div>
	</div>
</section>
