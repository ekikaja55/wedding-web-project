<script lang="ts">
	/**
	 * #hero — Opsi 4A Full-Width 12-Column Monumental Couple Name Poster (with Opsi 4B stored on standby)
	 * Features enlarged couple name & event time typography, "THE WEDDING OF" eyebrow,
	 * illuminated "00" architectural numeral when active, and continuous GSAP ScrollTrigger depth.
	 */
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import { COUPLE, EVENT } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import BotanicalArt from '#lib/components/icons/BotanicalArt.svelte';
	import MonogramCrest from '#lib/components/icons/MonogramCrest.svelte';

	interface Props {
		guestName: string | null;
		curtainOpened: boolean;
	}

	let { guestName, curtainOpened }: Props = $props();

	// Active layout: '4A' (Full-Width Monumental Poster). Standby: '4B' (Split-Scale Couture)
	const SPOTLIGHT_VARIANT: '4A' | '4B' = '4A';

	const displayGuest = $derived(guestName ?? 'Tamu Undangan');

	let sectionEl = $state<HTMLElement | null>(null);
	let watermarkEl = $state<HTMLElement | null>(null);
	let guestPlaqueEl = $state<HTMLElement | null>(null);
	let hasAnimatedEntrance = $state(false);
	let isLit = $state(true);

	// 1. Curtain-Reveal Split-Mask Entrance Choreography
	$effect(() => {
		if (!curtainOpened || hasAnimatedEntrance || !sectionEl) return;
		if (typeof window === 'undefined') return;

		hasAnimatedEntrance = true;
		const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (prefersReduced) return;

		const maskLines = sectionEl.querySelectorAll('[data-hero-mask-inner]');
		const hairlines = sectionEl.querySelectorAll('[data-hero-line]');
		const blocks = sectionEl.querySelectorAll('[data-hero-reveal]');

		const tl = gsap.timeline();
		tl.fromTo(
			hairlines,
			{ scaleX: 0, transformOrigin: 'left center' },
			{ scaleX: 1, duration: 0.9, stagger: 0.08, ease: 'expo.out' }
		)
			.fromTo(
				maskLines,
				{ yPercent: 112, rotateZ: 1.2 },
				{
					yPercent: 0,
					rotateZ: 0,
					duration: 1.05,
					stagger: 0.11,
					ease: 'power4.out'
				},
				'-=0.72'
			)
			.fromTo(
				blocks,
				{ y: 32, opacity: 0 },
				{ y: 0, opacity: 1, duration: 0.78, stagger: 0.08, ease: 'power3.out' },
				'-=0.68'
			);
	});

	// 2. Continuous Scroll-Scrubbed Depth Parallax & "00" Numeral Illumination Trigger
	$effect(() => {
		if (typeof window === 'undefined' || !sectionEl) return;
		const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (prefersReduced) return;

		gsap.registerPlugin(ScrollTrigger);

		const ctx = gsap.context(() => {
			ScrollTrigger.create({
				trigger: sectionEl,
				start: 'top 65%',
				end: 'bottom 35%',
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
					{ yPercent: 6 },
					{
						yPercent: -30,
						ease: 'none',
						scrollTrigger: {
							trigger: sectionEl,
							start: 'top top',
							end: 'bottom top',
							scrub: 0.6
						}
					}
				);
			}

			if (guestPlaqueEl) {
				gsap.fromTo(
					guestPlaqueEl,
					{ y: 18 },
					{
						y: -20,
						ease: 'none',
						scrollTrigger: {
							trigger: sectionEl,
							start: 'top top',
							end: 'bottom top',
							scrub: 0.55
						}
					}
				);
			}
		}, sectionEl);

		return () => ctx.revert();
	});

	function handlePlaquePointerMove(event: PointerEvent) {
		if (!guestPlaqueEl || typeof window === 'undefined') return;
		if (window.innerWidth < 1024) return;
		const rect = guestPlaqueEl.getBoundingClientRect();
		const relX = (event.clientX - rect.left) / rect.width - 0.5;
		const relY = (event.clientY - rect.top) / rect.height - 0.5;
		gsap.to(guestPlaqueEl, {
			rotateY: relX * 7,
			rotateX: -relY * 7,
			transformPerspective: 900,
			duration: 0.4,
			ease: 'power2.out',
			overwrite: 'auto'
		});
	}

	function handlePlaquePointerLeave() {
		if (!guestPlaqueEl) return;
		gsap.to(guestPlaqueEl, {
			rotateY: 0,
			rotateX: 0,
			duration: 0.6,
			ease: 'power3.out',
			overwrite: 'auto'
		});
	}
</script>

<section
	bind:this={sectionEl}
	id="hero"
	aria-labelledby="hero-heading"
	class="relative z-10 flex min-h-dvh w-full flex-col justify-between overflow-hidden border-b border-ink-brand/30 px-4 pt-6 pb-14 sm:px-8 sm:pt-8 sm:pb-16 lg:px-14"
>
	<!-- Scroll-Ribbon Activated Soft Watermark Numeral (00) -->
	<div
		bind:this={watermarkEl}
		aria-hidden="true"
		class="arch-watermark-numeral pointer-events-none absolute top-14 right-4 z-0 font-display-title text-[8.5rem] leading-none font-normal select-none sm:text-[13rem] lg:right-12 lg:text-[17.5rem] {isLit
			? 'is-lit'
			: ''}"
	>
		00
	</div>

	<!-- Top Architectural Index Bar -->
	<div
		data-hero-line
		class="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between border-b border-ink-brand/30 pb-4 pr-32 sm:pr-44"
	>
		<div class="flex items-center gap-3">
			<span class="arch-section-pill font-mono-tabular text-xs font-bold tracking-[0.22em] text-ink-brand uppercase sm:text-[13px] {isLit ? 'is-lit' : ''}">
				<span class="arch-section-dot" aria-hidden="true"></span>
				<span>00 / THE INVITATION</span>
			</span>
			<span class="hidden h-px w-8 bg-ink-brand/40 sm:inline-block" aria-hidden="true"></span>
			<span class="hidden font-mono-tabular text-xs font-semibold tracking-[0.16em] text-ink-primary uppercase sm:inline sm:text-[13px]">
				{EVENT.venue.city}
			</span>
		</div>
		<span class="font-mono-tabular text-xs font-bold tracking-[0.2em] text-ink-sage uppercase sm:text-sm">
			13 . 12 . 2026
		</span>
	</div>

	<!-- Main Center Stage: Full 12-Column Monumental Couple Name Poster + Plinth Grid -->
	<div class="relative z-10 mx-auto my-auto w-full max-w-6xl py-8 lg:py-11">
		<!-- Top Eyebrow & Blessing -->
		<div class="flex flex-col items-start">
			<div
				data-hero-reveal
				class="mb-3.5 inline-flex items-center gap-2.5 border border-ink-brand/45 bg-surface px-4 py-1.5 shadow-2xs"
			>
				<span class="h-2 w-2 bg-ink-brand" aria-hidden="true"></span>
				<span class="font-mono-tabular text-xs font-bold tracking-[0.24em] text-ink-brand uppercase sm:text-sm">
					THE WEDDING OF
				</span>
			</div>

			<p
				data-hero-reveal
				class="font-editorial-italic text-2xl leading-snug font-semibold text-ink-secondary sm:text-3xl lg:text-[2rem]"
			>
				Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta&apos;ala
			</p>
		</div>

		<!-- MONUMENTAL 12-COLUMN COUPLE NAME SPOTLIGHT (Opsi 4A Default / Opsi 4B Standby) -->
		{#if SPOTLIGHT_VARIANT === '4A'}
			<div class="relative mt-4 w-full border-t-2 border-b-2 border-ink-brand/55 bg-surface/55 px-3.5 py-6 shadow-2xs sm:bg-transparent sm:px-0 sm:py-8 sm:shadow-none lg:py-11">
				<!-- Mobile Corner Architectural Ticks for Editorial Spotlight Grandeur -->
				<span class="pointer-events-none absolute top-1.5 left-1.5 h-3.5 w-3.5 border-t-2 border-l-2 border-ink-brand sm:hidden" aria-hidden="true"></span>
				<span class="pointer-events-none absolute top-1.5 right-1.5 h-3.5 w-3.5 border-t-2 border-r-2 border-ink-brand sm:hidden" aria-hidden="true"></span>
				<span class="pointer-events-none absolute bottom-1.5 left-1.5 h-3.5 w-3.5 border-b-2 border-l-2 border-ink-brand sm:hidden" aria-hidden="true"></span>
				<span class="pointer-events-none absolute bottom-1.5 right-1.5 h-3.5 w-3.5 border-b-2 border-r-2 border-ink-brand sm:hidden" aria-hidden="true"></span>

				<h1
					id="hero-heading"
					class="font-display-title font-bold tracking-wide text-ink-primary drop-shadow-[0_1px_0_rgba(250,246,240,0.95)]"
				>
					<!-- Groom Full Name: Two-Tier Monumental Lockup on Mobile -> 12-Column Full Line on Desktop -->
					<span class="block overflow-hidden py-1">
						<span data-hero-mask-inner class="block">
							<span class="block text-[clamp(2.75rem,13.2vw,3.65rem)] leading-[0.95] tracking-[0.06em] sm:inline sm:text-[4.35rem] sm:leading-[1.03] sm:tracking-wide md:text-[5.1rem] lg:text-[5.65rem] xl:text-[6.25rem]">
								{COUPLE.groom.nickname}
							</span>
							<span class="mt-1 block text-[clamp(1.65rem,6.8vw,2.2rem)] leading-[1.06] font-semibold tracking-[0.07em] text-ink-primary/95 sm:mt-0 sm:ml-3.5 sm:inline sm:text-[4.35rem] sm:font-bold sm:tracking-wide md:text-[5.1rem] lg:text-[5.65rem] xl:text-[6.25rem]">
								Abdillah Kahfi
							</span>
						</span>
					</span>

					<!-- Architectural Ampersand & Prominent Event Date/Time Rail -->
					<span class="my-4 flex flex-wrap items-center gap-3 sm:my-5 sm:gap-5">
						<span data-hero-line class="h-0.5 w-12 bg-accent-cinnamon sm:w-28 lg:w-40" aria-hidden="true"></span>
						<span class="inline-flex h-12 w-12 items-center justify-center border-2 border-ink-brand bg-surface font-editorial-italic text-3xl font-bold text-ink-brand shadow-2xs sm:h-14 sm:w-14 sm:text-4xl">
							&amp;
						</span>
						<span data-hero-line class="h-px flex-1 bg-ink-brand/40" aria-hidden="true"></span>
						<span class="border border-ink-brand/50 bg-ink-brand px-3.5 py-1.5 font-mono-tabular text-xs font-bold tracking-[0.16em] text-surface uppercase shadow-2xs sm:bg-surface sm:px-4 sm:py-2 sm:text-base sm:text-ink-brand lg:text-lg">
							{EVENT.displayDate} / {EVENT.displayTime}
						</span>
					</span>

					<!-- Bride Full Name: Two-Tier Monumental Lockup on Mobile -> 12-Column Full Line on Desktop -->
					<span class="block overflow-hidden py-1 text-right sm:text-left lg:text-right">
						<span data-hero-mask-inner class="block">
							<span class="block text-[clamp(2.75rem,13.2vw,3.65rem)] leading-[0.95] tracking-[0.06em] sm:inline sm:text-[4.35rem] sm:leading-[1.03] sm:tracking-wide md:text-[5.1rem] lg:text-[5.65rem] xl:text-[6.25rem]">
								{COUPLE.bride.nickname}
							</span>
							<span class="mt-1 block text-[clamp(1.45rem,5.9vw,2rem)] leading-[1.08] font-semibold tracking-[0.05em] text-ink-primary/95 sm:mt-0 sm:ml-3.5 sm:inline sm:text-[4.35rem] sm:font-bold sm:tracking-wide md:text-[5.1rem] lg:text-[5.65rem] xl:text-[6.25rem]">
								Adysta Leonika Fauzy
							</span>
						</span>
					</span>
				</h1>
			</div>
		{:else}
			<!-- Standby Opsi 4B: Split-Scale Couture (Extra-Giant Nickname + Full Name Sub-headline) -->
			<h1
				id="hero-heading"
				class="mt-4 w-full border-t-2 border-b-2 border-ink-brand/40 py-6 text-ink-primary sm:py-8 lg:py-10"
			>
				<span class="block overflow-hidden">
					<span data-hero-mask-inner class="block font-display-title text-6xl leading-none font-bold sm:text-8xl lg:text-[7.5rem]">
						{COUPLE.groom.nickname}
					</span>
				</span>
				<span class="mt-1 block font-editorial-italic text-2xl font-semibold text-ink-secondary sm:text-3xl">
					{COUPLE.groom.fullName}
				</span>
				<span class="my-3 flex items-center gap-4 font-editorial-italic text-3xl text-ink-brand">
					<span data-hero-line class="h-0.5 w-20 bg-accent-cinnamon" aria-hidden="true"></span>
					<span>&amp;</span>
					<span data-hero-line class="h-px flex-1 bg-ink-brand/35" aria-hidden="true"></span>
				</span>
				<span class="block overflow-hidden lg:text-right">
					<span data-hero-mask-inner class="block font-display-title text-6xl leading-none font-bold sm:text-8xl lg:text-[7.5rem]">
						{COUPLE.bride.nickname}
					</span>
				</span>
				<span class="mt-1 block font-editorial-italic text-2xl font-semibold text-ink-secondary sm:text-3xl lg:text-right">
					{COUPLE.bride.fullName}
				</span>
			</h1>
		{/if}

		<!-- Bottom 12-Column Architectural Plinth: Enlarged Event Schedule Matrix (Cols 1-7) + Guest Honor Plaque (Cols 8-12) -->
		<div class="mt-8 grid grid-cols-1 items-stretch gap-7 lg:mt-10 lg:grid-cols-12 lg:gap-8">
			<!-- Left 7 Columns: Enlarged High-Impact Event Time & Date Matrix -->
			<div data-hero-reveal class="flex flex-col justify-between lg:col-span-7">
				<div class="grid w-full grid-cols-1 border-2 border-ink-brand/45 bg-surface shadow-2xs sm:grid-cols-3">
					<div class="border-b border-ink-brand/30 px-5 py-5 sm:border-r sm:border-b-0 sm:px-6 sm:py-6">
						<p class="font-mono-tabular text-xs font-bold tracking-[0.2em] text-ink-brand uppercase sm:text-sm">
							Tanggal Acara
						</p>
						<p class="mt-2 font-mono-tabular text-2xl leading-tight font-bold text-ink-primary sm:text-3xl lg:text-[2.1rem]">
							13 Des 2026
						</p>
						<p class="mt-1 text-sm font-semibold text-ink-secondary sm:text-base">
							Hari Minggu
						</p>
					</div>
					<div class="border-b border-ink-brand/30 bg-subtle/40 px-5 py-5 sm:border-r sm:border-b-0 sm:px-6 sm:py-6">
						<p class="font-mono-tabular text-xs font-bold tracking-[0.2em] text-ink-brand uppercase sm:text-sm">
							Waktu Pelaksanaan
						</p>
						<p class="mt-2 font-mono-tabular text-2xl leading-tight font-bold text-ink-brand sm:text-3xl lg:text-[2.1rem]">
							{EVENT.displayTime}
						</p>
						<p class="mt-1 text-sm font-semibold text-ink-primary sm:text-base">
							09:00 Pagi - Selesai
						</p>
					</div>
					<div class="px-5 py-5 sm:px-6 sm:py-6">
						<p class="font-mono-tabular text-xs font-bold tracking-[0.2em] text-ink-brand uppercase sm:text-sm">
							Kota &amp; Lokasi
						</p>
						<p class="mt-2 text-2xl leading-tight font-bold text-ink-primary sm:text-3xl lg:text-[2rem]">
							Denpasar, Bali
						</p>
						<p class="mt-1 text-sm font-semibold text-ink-secondary sm:text-base">
							Denpasar Barat 80113
						</p>
					</div>
				</div>

				<div class="mt-5 flex flex-col justify-between gap-4 border border-ink-brand/35 bg-subtle/55 p-5 sm:flex-row sm:items-center">
					<div class="flex items-center gap-3.5">
						<div class="shrink-0">
							<MonogramCrest size="sm" showRing={false} />
						</div>
						<p class="text-base leading-relaxed font-medium text-ink-primary sm:text-[17px]">
							Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu berkenan hadir memberikan doa restu.
						</p>
					</div>
					<a
						href="#couple"
						class="inline-flex min-h-12 shrink-0 items-center justify-center gap-2.5 bg-ink-brand px-6 py-3.5 text-sm font-bold tracking-[0.18em] text-surface uppercase transition-all hover:bg-ink-primary active:translate-y-px"
					>
						<span>Telusuri Acara</span>
						<Icon name="arrow-down" size={17} />
					</a>
				</div>
			</div>

			<!-- Right 5 Columns: Dedicated Guest Honor Plaque with 3D Micro-Tilt & Scrubbed Offset -->
			<div data-hero-reveal class="flex flex-col lg:col-span-5">
				<article
					bind:this={guestPlaqueEl}
					onpointermove={handlePlaquePointerMove}
					onpointerleave={handlePlaquePointerLeave}
					class="arch-card arch-card-offset relative flex h-full flex-col justify-between border-ink-brand/45 p-6 sm:p-7"
				>
					<div class="pointer-events-none absolute -top-3 -right-3 text-accent-cinnamon/25">
						<BotanicalArt variant="rose-boutonniere" size={112} />
					</div>

					<div class="flex items-center justify-between border-b border-ink-brand/25 pb-3">
						<span class="font-mono-tabular text-xs font-bold tracking-[0.2em] text-ink-brand uppercase">
							DEDICATED INVITATION
						</span>
						<span class="h-2 w-2 bg-ink-brand" aria-hidden="true"></span>
					</div>

					<div class="my-4 border-l-2 border-ink-brand bg-subtle/65 px-4 py-4">
						<p class="font-mono-tabular text-xs font-bold tracking-[0.2em] text-ink-brand uppercase sm:text-[13px]">
							Kepada Yth. Bapak / Ibu
						</p>
						<p
							data-testid="guest-name"
							class="mt-1.5 font-display-title text-2xl leading-snug font-bold wrap-break-word text-ink-primary sm:text-3xl"
						>
							{displayGuest}
						</p>
						<p class="mt-1 font-editorial-italic text-base font-semibold text-ink-secondary">
							Di Tempat
						</p>
					</div>

					<div class="flex items-center justify-between border-t border-ink-brand/25 pt-3 text-xs font-semibold text-ink-secondary">
						<span class="font-mono-tabular tracking-[0.16em] text-ink-primary uppercase">
							Undangan Resmi
						</span>
						<span class="font-editorial-italic text-base font-semibold text-ink-brand">
							Alkindi &amp; Jilan
						</span>
					</div>
				</article>
			</div>
		</div>
	</div>

	<!-- Bottom Architectural Footnote -->
	<div
		data-hero-line
		class="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between border-t border-ink-brand/30 pt-4 text-xs font-medium text-ink-secondary sm:text-[13px]"
	>
		<span class="font-mono-tabular font-semibold tracking-[0.18em] text-ink-primary uppercase">
			{COUPLE.groom.nickname} &amp; {COUPLE.bride.nickname} / BALI
		</span>
		<a
			href="#couple"
			class="inline-flex min-h-11 items-center gap-1.5 font-mono-tabular text-xs font-bold tracking-[0.18em] text-ink-brand uppercase transition-colors hover:text-ink-primary"
		>
			<span>Gulir ke Bawah</span>
			<Icon name="arrow-down" size={15} />
		</a>
	</div>
</section>
