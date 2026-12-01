<script lang="ts">
	/**
	 * #event — Server-Synced Countdown Timer & Schedule Details
	 * Features scroll-activated "02" numeral illumination, "Hitung Mundur Acara" heading,
	 * split-mask heading reveal, and 3D perspective wave stagger on the 4 countdown cells.
	 */
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import { EVENT, EVENT_STARTS_AT_MS, buildGoogleCalendarUrl } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import BotanicalArt from '#lib/components/icons/BotanicalArt.svelte';
	import {
		liteMode,
		observeSectionLit,
		prefersReducedMotion
	} from '#lib/stores/performance.svelte.ts';

	interface Props {
		serverNow: number;
	}

	let { serverNow }: Props = $props();

	let currentNow = $state(0);
	let sectionEl = $state<HTMLElement | null>(null);
	let watermarkEl = $state<HTMLElement | null>(null);
	let headingMaskEl = $state<HTMLElement | null>(null);
	let headerLineEl = $state<HTMLElement | null>(null);
	let secondsDigitEl = $state<HTMLElement | null>(null);
	let isLit = $state(false);

	$effect(() => {
		const clockOffset = serverNow - Date.now();
		currentNow = Date.now() + clockOffset;

		const interval = setInterval(() => {
			currentNow = Date.now() + clockOffset;
			if (
				secondsDigitEl &&
				isLit &&
				!liteMode.active &&
				!prefersReducedMotion() &&
				typeof window !== 'undefined'
			) {
				gsap.fromTo(
					secondsDigitEl,
					{ scale: 1.12 },
					{ scale: 1, duration: 0.32, ease: 'power2.out' }
				);
			}
		}, 1000);

		return () => clearInterval(interval);
	});

	$effect(() => {
		if (typeof window === 'undefined' || !sectionEl) return;
		if (liteMode.active || prefersReducedMotion()) {
			return observeSectionLit(sectionEl, (lit) => {
				isLit = lit;
			});
		}

		gsap.registerPlugin(ScrollTrigger);

		const ctx = gsap.context(() => {
			// 1. Scroll-Ribbon Reached Section -> Soft Tint "02" Numeral & Pill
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

			const cells = sectionEl?.querySelectorAll('[data-countdown-cell]');
			if (cells && cells.length > 0) {
				gsap.fromTo(
					cells,
					{ opacity: 0, scale: 0.86, y: 28, rotateX: -25 },
					{
						opacity: 1,
						scale: 1,
						y: 0,
						rotateX: 0,
						duration: 0.65,
						stagger: 0.09,
						ease: 'back.out(1.45)',
						scrollTrigger: {
							trigger: sectionEl,
							start: 'top 80%',
							toggleActions: 'play none none reverse'
						}
					}
				);
			}

			const scheduleCard = sectionEl?.querySelector('[data-schedule-card]');
			if (scheduleCard) {
				gsap.fromTo(
					scheduleCard,
					{ x: 28, y: 24, opacity: 0 },
					{
						x: 0,
						y: 0,
						opacity: 1,
						duration: 0.75,
						ease: 'power3.out',
						scrollTrigger: {
							trigger: scheduleCard,
							start: 'top 86%',
							toggleActions: 'play none none reverse'
						}
					}
				);
			}
		}, sectionEl);

		return () => ctx.revert();
	});

	const effectiveNow = $derived(currentNow > 0 ? currentNow : serverNow);
	const remainingMs = $derived(Math.max(0, EVENT_STARTS_AT_MS - effectiveNow));
	const isReached = $derived(remainingMs <= 0);

	const countdown = $derived.by(() => {
		const totalSeconds = Math.floor(remainingMs / 1000);
		const days = Math.floor(totalSeconds / 86400);
		const hours = Math.floor((totalSeconds % 86400) / 3600);
		const minutes = Math.floor((totalSeconds % 3600) / 60);
		const seconds = totalSeconds % 60;

		const pad = (n: number) => String(n).padStart(2, '0');
		return {
			days: pad(days),
			hours: pad(hours),
			minutes: pad(minutes),
			seconds: pad(seconds)
		};
	});

	const googleCalendarUrl = buildGoogleCalendarUrl();
</script>

<section
	bind:this={sectionEl}
	id="event"
	aria-labelledby="event-heading"
	class="relative z-10 w-full overflow-hidden border-b border-ink-brand/30 px-4 py-16 sm:px-8 sm:py-24 lg:px-14"
>
	<!-- Scroll-Ribbon Activated Soft Watermark Numeral (02) -->
	<div
		bind:this={watermarkEl}
		aria-hidden="true"
		class="arch-watermark-numeral pointer-events-none absolute top-12 right-4 z-0 font-display-title text-[5.5rem] leading-none font-normal select-none sm:text-[12rem] lg:right-12 lg:text-[16.5rem] {isLit
			? 'is-lit'
			: ''}"
	>
		02
	</div>

	<div class="relative z-10 mx-auto max-w-6xl">
		<!-- Section Header Bar with Split-Mask Reveal & Self-Drawing Hairline -->
		<div class="flex flex-col justify-between gap-3 pb-5 sm:flex-row sm:items-end">
			<div>
				<span class="arch-section-pill font-mono-tabular text-xs font-bold tracking-[0.22em] text-ink-brand uppercase sm:text-[13px] {isLit ? 'is-lit' : ''}">
					<span>02 / TIME &amp; SCHEDULE</span>
				</span>
				<h2
					id="event-heading"
					class="mt-3 overflow-hidden font-display-title text-3xl font-semibold text-ink-primary sm:text-4xl lg:text-[2.65rem]"
				>
					<span bind:this={headingMaskEl} class="block">
						Hitung Mundur Acara
					</span>
				</h2>
			</div>
			<p class="font-editorial-italic text-xl font-medium text-ink-secondary sm:text-2xl">
				Menuju hari bahagia yang telah dinantikan
			</p>
		</div>
		<div bind:this={headerLineEl} class="h-px w-full bg-ink-brand/35" aria-hidden="true"></div>

		<!-- Asymmetric Countdown & Schedule Grid -->
		<div class="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
			<!-- Left 7 Cols: Server-Synced Architectural Countdown Matrix -->
			<div class="arch-card relative flex flex-col justify-between border-ink-brand/35 p-6 sm:p-8 lg:col-span-7">
				<div class="flex flex-wrap items-center justify-between gap-2 border-b border-ink-brand/25 pb-4">
					<div class="flex items-center gap-2">
						<Icon name="clock" size={19} class="text-ink-brand" />
						<span class="font-mono-tabular text-xs font-semibold tracking-[0.18em] text-ink-primary uppercase sm:text-[13px]">
							COUNTDOWN / MENUJU AKAD &amp; RESEPSI
						</span>
					</div>
					<span
						class="border border-ink-brand/40 bg-subtle/75 px-3 py-1 font-mono-tabular text-xs font-semibold tracking-wider text-ink-primary uppercase"
					>
						{isReached ? 'Acara Telah Berlangsung' : 'Server-Synced WITA (UTC+8)'}
					</span>
				</div>

				<!-- 4-Cell Tabular Numeral Grid -->
				<div
					data-testid="countdown-timer"
					class="my-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-4"
					role="timer"
					aria-label="Hitung mundur menuju 13 Desember 2026 pukul 09:00 WITA"
				>
					<div
						data-countdown-cell
						class="flex flex-col items-center justify-center border border-ink-brand/35 bg-canvas/80 px-3 py-5 text-center"
					>
						<span class="font-mono-tabular text-4xl font-semibold text-ink-brand sm:text-5xl">
							{countdown.days}
						</span>
						<span class="mt-2 font-mono-tabular text-xs font-semibold tracking-[0.2em] text-ink-primary uppercase">
							Hari
						</span>
					</div>

					<div
						data-countdown-cell
						class="flex flex-col items-center justify-center border border-ink-brand/35 bg-canvas/80 px-3 py-5 text-center"
					>
						<span class="font-mono-tabular text-4xl font-semibold text-ink-brand sm:text-5xl">
							{countdown.hours}
						</span>
						<span class="mt-2 font-mono-tabular text-xs font-semibold tracking-[0.2em] text-ink-primary uppercase">
							Jam
						</span>
					</div>

					<div
						data-countdown-cell
						class="flex flex-col items-center justify-center border border-ink-brand/35 bg-canvas/80 px-3 py-5 text-center"
					>
						<span class="font-mono-tabular text-4xl font-semibold text-ink-brand sm:text-5xl">
							{countdown.minutes}
						</span>
						<span class="mt-2 font-mono-tabular text-xs font-semibold tracking-[0.2em] text-ink-primary uppercase">
							Menit
						</span>
					</div>

					<div
						data-countdown-cell
						class="flex flex-col items-center justify-center border border-ink-brand/35 bg-canvas/80 px-3 py-5 text-center"
					>
						<span
							bind:this={secondsDigitEl}
							class="inline-block font-mono-tabular text-4xl font-semibold text-ink-brand sm:text-5xl"
						>
							{countdown.seconds}
						</span>
						<span class="mt-2 font-mono-tabular text-xs font-semibold tracking-[0.2em] text-ink-primary uppercase">
							Detik
						</span>
					</div>
				</div>

				<div class="flex flex-col justify-between gap-4 border-t border-ink-brand/25 pt-4 sm:flex-row sm:items-center">
					<p class="text-sm leading-relaxed font-medium text-ink-secondary">
						Waktu mengacu pada zona Waktu Indonesia Tengah ({EVENT.timeZoneLabel} / UTC+8).
					</p>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a
						href={googleCalendarUrl}
						target="_blank"
						rel="external noopener noreferrer"
						class="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 border border-ink-brand bg-ink-brand px-5 py-3 text-xs font-semibold tracking-[0.16em] text-surface uppercase transition-colors hover:bg-ink-primary"
					>
						<Icon name="calendar" size={17} />
						<span>Simpan ke Kalender</span>
						<Icon name="share-box" size={15} />
					</a>
				</div>
			</div>

			<!-- Right 5 Cols: Architectural Date & Time Card -->
			<div
				data-schedule-card
				class="arch-card arch-card-offset relative flex flex-col justify-between overflow-hidden border-ink-brand/35 bg-subtle/60 p-6 sm:p-8 lg:col-span-5"
			>
				<div class="pointer-events-none absolute -right-4 -bottom-4 text-accent-cinnamon/20">
					<BotanicalArt variant="rose-boutonniere" size={148} flip={true} />
				</div>

				<div class="relative z-10">
					<span class="font-mono-tabular text-xs font-semibold tracking-[0.2em] text-ink-sage uppercase sm:text-[13px]">
						SAVE THE DATE / JADWAL UTAMA
					</span>

					<div class="mt-5 border-l-2 border-ink-brand pl-4">
						<p class="font-mono-tabular text-xs font-semibold tracking-[0.18em] text-ink-brand uppercase">
							Hari &amp; Tanggal
						</p>
						<p class="mt-1 font-display-title text-2xl font-semibold text-ink-primary sm:text-3xl">
							{EVENT.displayDate}
						</p>
					</div>

					<div class="mt-5 border-l-2 border-accent-cinnamon pl-4">
						<p class="font-mono-tabular text-xs font-semibold tracking-[0.18em] text-ink-brand uppercase">
							Waktu Pelaksanaan
						</p>
						<p class="mt-1 font-mono-tabular text-2xl font-semibold text-ink-primary">
							Pukul {EVENT.displayTime}
						</p>
						<p class="mt-0.5 text-sm font-medium text-ink-secondary">
							Pukul 09:00 pagi hingga selesai
						</p>
					</div>

					<div class="mt-5 border-l-2 border-ink-brand/45 pl-4">
						<p class="font-mono-tabular text-xs font-semibold tracking-[0.18em] text-ink-brand uppercase">
							Bertempat Di
						</p>
						<p class="mt-1 text-base leading-relaxed font-medium text-ink-primary">
							{EVENT.venue.address}
						</p>
					</div>
				</div>

				<div class="relative z-10 mt-6 border-t border-ink-brand/25 pt-4">
					<a
						href="#location"
						class="inline-flex min-h-11 items-center gap-2 font-mono-tabular text-xs font-semibold tracking-[0.16em] text-ink-brand uppercase transition-colors hover:text-ink-primary sm:text-[13px]"
					>
						<Icon name="map-location" size={17} />
						<span>Lihat Peta &amp; Petunjuk Arah</span>
						<Icon name="arrow-down" size={15} />
					</a>
				</div>
			</div>
		</div>
	</div>
</section>
