<script lang="ts">
	/**
	 * CurtainGate — Seamless Two-Stage Full-Screen Architectural Curtain Overlay
	 * Features high-clarity asset_overlay_3.webp motif, translucent glass-linen containers
	 * that blend organically with the artwork, an eye-catching Date/Time/Place architectural bar,
	 * Opsi 4A Monumental Couple Name Split-Mask Entrance, and staggered upward curtain lift.
	 */
	import { gsap } from 'gsap';
	import { COUPLE, EVENT } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';

	interface Props {
		guestName: string | null;
		onStartAudio: () => void;
		onCurtainOpened: () => void;
	}

	let { guestName, onStartAudio, onCurtainOpened }: Props = $props();

	const displayGuest = $derived(guestName ?? 'Tamu Undangan');

	let progress = $state(0);
	let isReady = $state(false);
	let isLifting = $state(false);
	let isDismissed = $state(false);

	let rootOverlayEl = $state<HTMLElement | null>(null);
	let primaryCurtainEl = $state<HTMLElement | null>(null);
	let underCurtainEl = $state<HTMLElement | null>(null);
	let artworkBackdropEl = $state<HTMLElement | null>(null);
	let ticketContentEl = $state<HTMLElement | null>(null);

	// Lock html + body scroll while the curtain overlay covers the viewport
	$effect(() => {
		if (typeof document === 'undefined') return;
		const html = document.documentElement;
		const body = document.body;
		if (!isDismissed) {
			html.style.overflow = 'hidden';
			html.style.overscrollBehavior = 'none';
			body.style.overflow = 'hidden';
			body.style.overscrollBehavior = 'none';
		} else {
			html.style.overflow = '';
			html.style.overscrollBehavior = '';
			body.style.overflow = '';
			body.style.overscrollBehavior = '';
		}
		return () => {
			html.style.overflow = '';
			html.style.overscrollBehavior = '';
			body.style.overflow = '';
			body.style.overscrollBehavior = '';
		};
	});

	// Grand Curtain Mount Entrance Choreography (Split-Mask Names + Artwork Zoom-Out)
	$effect(() => {
		if (typeof window === 'undefined' || !primaryCurtainEl) return;
		const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (prefersReduced) return;

		const ctx = gsap.context(() => {
			const maskNames = primaryCurtainEl?.querySelectorAll('[data-curtain-mask-name]');
			const hairlines = primaryCurtainEl?.querySelectorAll('[data-curtain-line]');
			const fadeBlocks = primaryCurtainEl?.querySelectorAll('[data-curtain-fade]');

			if (artworkBackdropEl) {
				gsap.fromTo(
					artworkBackdropEl,
					{ scale: 1.09, opacity: 0 },
					{ scale: 1, opacity: 1, duration: 1.5, ease: 'power3.out' }
				);
			}

			if (hairlines && hairlines.length > 0) {
				gsap.fromTo(
					hairlines,
					{ scaleX: 0, transformOrigin: 'center center' },
					{ scaleX: 1, duration: 1.0, stagger: 0.08, ease: 'expo.out', delay: 0.1 }
				);
			}

			if (maskNames && maskNames.length > 0) {
				gsap.fromTo(
					maskNames,
					{ yPercent: 112, rotateZ: 1 },
					{
						yPercent: 0,
						rotateZ: 0,
						duration: 1.05,
						stagger: 0.12,
						ease: 'power4.out',
						delay: 0.15
					}
				);
			}

			if (fadeBlocks && fadeBlocks.length > 0) {
				gsap.fromTo(
					fadeBlocks,
					{ y: 22, opacity: 0 },
					{ y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: 'power3.out', delay: 0.25 }
				);
			}
		}, primaryCurtainEl);

		return () => ctx.revert();
	});

	// Stage A: Asset Readiness Preloader (Fonts + Minimum Choreography Window)
	$effect(() => {
		if (typeof window === 'undefined') return;

		let cancelled = false;
		const startTime = performance.now();
		const minDuration = 1700;

		const tickInterval = setInterval(() => {
			if (cancelled || isReady) return;
			const elapsed = performance.now() - startTime;
			const target = Math.min(96, Math.floor((elapsed / minDuration) * 96));
			if (target > progress) progress = target;
		}, 35);

		const fontsPromise =
			'fonts' in document
				? document.fonts.ready.catch(() => undefined)
				: Promise.resolve();

		const minWaitPromise = new Promise<void>((resolve) => setTimeout(resolve, minDuration));
		const maxCeilingPromise = new Promise<void>((resolve) => setTimeout(resolve, 2400));

		void Promise.race([Promise.all([fontsPromise, minWaitPromise]), maxCeilingPromise]).then(
			() => {
				if (cancelled) return;
				clearInterval(tickInterval);
				progress = 100;
				isReady = true;
			}
		);

		return () => {
			cancelled = true;
			clearInterval(tickInterval);
		};
	});

	function handleOpenCurtain() {
		if (isLifting || isDismissed) return;
		isLifting = true;

		// 1. Trigger audio immediately inside the synchronous user click gesture
		onStartAudio();

		const prefersReduced =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (prefersReduced || !primaryCurtainEl || !underCurtainEl || !ticketContentEl) {
			isDismissed = true;
			onCurtainOpened();
			return;
		}

		// 2. Multi-Layer Architectural Curtain Lift with Inner Artwork Counter-Parallax
		const tl = gsap.timeline({
			onComplete: () => {
				isDismissed = true;
			}
		});

		tl.to(ticketContentEl, {
			y: -32,
			opacity: 0,
			scale: 0.97,
			duration: 0.36,
			ease: 'power2.in'
		})
			.to(
				primaryCurtainEl,
				{
					yPercent: -102,
					duration: 1.14,
					ease: 'power4.inOut',
					onStart: () => {
						// Trigger hero entrance choreography right as the curtain reveals it
						setTimeout(() => onCurtainOpened(), 300);
					}
				},
				'-=0.06'
			)
			.to(
				underCurtainEl,
				{
					yPercent: -102,
					duration: 1.1,
					ease: 'power4.inOut'
				},
				'<0.09'
			);

		if (artworkBackdropEl) {
			tl.to(
				artworkBackdropEl,
				{
					yPercent: 22,
					scale: 1.07,
					duration: 1.14,
					ease: 'power4.inOut'
				},
				'<'
			);
		}
	}
</script>

{#if !isDismissed}
	<div
		bind:this={rootOverlayEl}
		data-testid="curtain-gate-overlay"
		role="dialog"
		aria-modal="true"
		aria-labelledby="curtain-couple-title"
		class="fixed inset-0 z-50 h-dvh w-screen touch-none overflow-hidden overscroll-none select-none"
	>
		<!-- Secondary Terracotta / Powder Petal Under-Curtain Layer (Staggered Lift Follow) -->
		<div
			bind:this={underCurtainEl}
			aria-hidden="true"
			class="
				pointer-events-none absolute inset-0 z-10 flex flex-col justify-end
				border-b-4 border-ink-brand bg-subtle
			"
		>
			<div class="h-3 w-full bg-ink-brand"></div>
		</div>

		<!-- Primary Warm Alabaster & Linen Architectural Curtain Panel -->
		<div
			bind:this={primaryCurtainEl}
			class="
				paper-grain relative z-20 flex h-full w-full flex-col justify-between overflow-hidden
				border-b-2 border-ink-brand bg-surface px-4 py-4 sm:px-8 sm:py-6 lg:px-14
			"
		>
			<!-- Softened Classic Analog Grain Backdrop Layer (asset_overlay_3 blended + classic film grain) -->
			<div
				bind:this={artworkBackdropEl}
				aria-hidden="true"
				class="pointer-events-none absolute inset-0 z-0 overflow-hidden"
			>
				<picture>
					<source srcset="/asset_overlay_3.webp" type="image/webp" />
					<img
						src="/asset_overlay_3"
						alt=""
						fetchpriority="high"
						decoding="async"
						class="h-full w-full scale-[1.01] object-cover object-center opacity-54 blur-[0.45px] contrast-[0.95] sepia-[0.1] mix-blend-multiply sm:opacity-58"
					/>
				</picture>

				<!-- Soft Warm Linen Veil so background artwork feels muted ("saru") and classic -->
				<div
					class="absolute inset-0"
					style="background: radial-gradient(circle at 50% 48%, rgba(250, 246, 240, 0.46) 0%, rgba(244, 236, 226, 0.32) 55%, rgba(244, 236, 226, 0.22) 100%);"
				></div>

				<!-- Soft Classic Film Grain Texture (SVG Fractal Noise + Fine Halftone Grain) -->
				<svg
					class="pointer-events-none absolute inset-0 h-full w-full opacity-[0.22] mix-blend-multiply"
					xmlns="http://www.w3.org/2000/svg"
				>
					<filter id="curtain-classic-film-noise">
						<feTurbulence
							type="fractalNoise"
							baseFrequency="0.8"
							numOctaves="3"
							stitchTiles="stitch"
						/>
						<feColorMatrix type="saturate" values="0" />
					</filter>
					<rect width="100%" height="100%" filter="url(#curtain-classic-film-noise)" />
				</svg>
				<div class="classic-film-grain pointer-events-none absolute inset-0 opacity-75"></div>
			</div>

			<!-- Outer Architectural Swiss Hairline Frame -->
			<div
				class="pointer-events-none absolute inset-2.5 z-10 border border-ink-brand/45 sm:inset-5"
				aria-hidden="true"
			></div>

			<!-- Top Curtain Header Bar -->
			<div
				data-curtain-line
				class="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-2 border-b border-ink-brand/40 bg-surface/50 px-2.5 py-2 backdrop-blur-[2px] sm:px-3"
			>
				<span class="font-mono-tabular text-[10px] font-bold tracking-[0.14em] whitespace-nowrap text-ink-brand uppercase sm:text-[13px] sm:tracking-[0.22em]">
					THE INVITATION
				</span>
				<span class="font-mono-tabular text-[10px] font-bold tracking-[0.12em] whitespace-nowrap text-ink-primary uppercase sm:text-[13px] sm:tracking-[0.2em]">
					13.12.2026 / BALI
				</span>
			</div>

			<!-- Center Curtain Stage: Translucent Opsi 4A Couple Name Container + Translucent Guest Container -->
			<div
				bind:this={ticketContentEl}
				class="relative z-10 mx-auto my-auto flex w-full max-w-5xl flex-col items-center px-2 py-2 text-center"
			>
				<div
					data-curtain-fade
					class="inline-flex items-center gap-2 border border-ink-brand/50 bg-surface/65 px-4 py-1 shadow-2xs backdrop-blur-[3px]"
				>
					<span class="h-1.5 w-1.5 bg-ink-brand" aria-hidden="true"></span>
					<p class="font-mono-tabular text-xs font-bold tracking-[0.26em] text-ink-brand uppercase sm:text-[13px]">
						THE WEDDING OF
					</p>
					<span class="h-1.5 w-1.5 bg-ink-brand" aria-hidden="true"></span>
				</div>

				<!-- Translucent Couple Name Plinth (Monumental Mobile Two-Tier Lockup + Desktop 12-Col Poster) -->
				<div
					class="relative mt-2 w-full border-t-2 border-b-2 border-ink-brand/55 bg-surface/48 px-3 py-4 shadow-xs backdrop-blur-[3px] sm:mt-3 sm:px-8 sm:py-6"
				>
					<!-- Inner Corner Architectural Ticks for Editorial Grandeur -->
					<span class="pointer-events-none absolute top-1.5 left-1.5 h-3 w-3 border-t-2 border-l-2 border-ink-brand" aria-hidden="true"></span>
					<span class="pointer-events-none absolute top-1.5 right-1.5 h-3 w-3 border-t-2 border-r-2 border-ink-brand" aria-hidden="true"></span>
					<span class="pointer-events-none absolute bottom-1.5 left-1.5 h-3 w-3 border-b-2 border-l-2 border-ink-brand" aria-hidden="true"></span>
					<span class="pointer-events-none absolute bottom-1.5 right-1.5 h-3 w-3 border-b-2 border-r-2 border-ink-brand" aria-hidden="true"></span>

					<h2
						id="curtain-couple-title"
						class="font-display-title font-bold tracking-wide text-ink-primary drop-shadow-[0_1px_0_rgba(250,246,240,0.9)]"
					>
						<!-- Groom Monumental Lockup -->
						<span class="block overflow-hidden py-0.5">
							<span data-curtain-mask-name class="block">
								<span class="block text-[clamp(2.35rem,11.5vw,3.15rem)] leading-[0.96] tracking-[0.06em] sm:inline sm:text-5xl sm:leading-[1.05] sm:tracking-wide md:text-6xl lg:text-[4.25rem]">
									{COUPLE.groom.nickname}
								</span>
								<span class="mt-0.5 block text-[clamp(1.35rem,5.6vw,1.8rem)] leading-[1.08] font-semibold tracking-[0.08em] text-ink-primary/95 sm:mt-0 sm:ml-3 sm:inline sm:text-5xl sm:font-bold sm:tracking-wide md:text-6xl lg:text-[4.25rem]">
									Abdillah Kahfi
								</span>
							</span>
						</span>

						<!-- Sculptural Ampersand Crest Divider -->
						<span class="my-2 flex items-center justify-center gap-3 font-editorial-italic text-2xl font-semibold text-ink-brand sm:my-2.5 sm:gap-5 sm:text-4xl">
							<span data-curtain-line class="h-0.5 w-14 bg-ink-brand/60 sm:w-24" aria-hidden="true"></span>
							<span class="inline-flex h-10 w-10 items-center justify-center border-2 border-ink-brand bg-surface/90 text-2xl font-bold shadow-2xs sm:h-11 sm:w-11 sm:text-2xl">
								&amp;
							</span>
							<span data-curtain-line class="h-0.5 w-14 bg-ink-brand/60 sm:w-24" aria-hidden="true"></span>
						</span>

						<!-- Bride Monumental Lockup -->
						<span class="block overflow-hidden py-0.5">
							<span data-curtain-mask-name class="block">
								<span class="block text-[clamp(2.35rem,11.5vw,3.15rem)] leading-[0.96] tracking-[0.06em] sm:inline sm:text-5xl sm:leading-[1.05] sm:tracking-wide md:text-6xl lg:text-[4.25rem]">
									{COUPLE.bride.nickname}
								</span>
								<span class="mt-0.5 block text-[clamp(1.25rem,5.1vw,1.7rem)] leading-[1.08] font-semibold tracking-[0.06em] text-ink-primary/95 sm:mt-0 sm:ml-3 sm:inline sm:text-5xl sm:font-bold sm:tracking-wide md:text-6xl lg:text-[4.25rem]">
									Adysta Leonika Fauzy
								</span>
							</span>
						</span>
					</h2>

					<!-- Eye-Catching Architectural Date, Time & Place Strip -->
					<div
						data-curtain-fade
						class="mt-3.5 inline-flex flex-wrap items-center justify-center border border-ink-brand/55 bg-surface/75 shadow-2xs backdrop-blur-xs sm:mt-4"
					>
						<div class="flex items-center gap-2 border-r border-ink-brand/30 px-3.5 py-1.5 sm:px-4 sm:py-2">
							<Icon name="calendar" size={16} class="text-ink-brand" />
							<span class="font-mono-tabular text-xs font-bold tracking-[0.14em] text-ink-primary uppercase sm:text-sm">
								{EVENT.displayDate}
							</span>
						</div>

						<div class="flex items-center gap-1.5 bg-ink-brand px-3.5 py-1.5 text-surface sm:px-4 sm:py-2">
							<Icon name="clock" size={15} />
							<span class="font-mono-tabular text-xs font-bold tracking-[0.18em] uppercase sm:text-sm">
								{EVENT.displayTime}
							</span>
						</div>

						<div class="flex w-full items-center justify-center gap-1.5 border-t border-ink-brand/30 px-3.5 py-1.5 sm:w-auto sm:border-t-0 sm:border-l sm:px-4 sm:py-2">
							<Icon name="map-location" size={16} class="text-ink-brand" />
							<span class="font-mono-tabular text-xs font-bold tracking-[0.16em] text-ink-brand uppercase sm:text-sm">
								{EVENT.venue.city}
							</span>
						</div>
					</div>
				</div>

				<!-- Translucent Dedicated Guest Ticket Box (No opaque .arch-card background override) -->
				<div
					data-curtain-fade
					class="arch-card-offset relative mt-4 w-full max-w-lg border border-ink-brand/55 bg-surface/55 px-5 py-4 shadow-xs backdrop-blur-[4px] sm:mt-5 sm:px-8 sm:py-6"
				>
					<p
						data-testid="curtain-salutation"
						class="font-mono-tabular text-xs font-bold tracking-[0.22em] text-ink-brand uppercase sm:text-[13px]"
					>
						Kepada Yth. Bapak / Ibu
					</p>

					<p
						data-testid="curtain-guest-name"
						class="mt-1.5 font-display-title text-2xl leading-snug font-bold wrap-break-word text-ink-primary sm:text-3xl"
					>
						{displayGuest}
					</p>

					<!-- Stage A (Splash Preloader Progress) vs Stage B (Lihat Undangan Button) -->
					<div class="mt-4 sm:mt-5">
						{#if !isReady}
							<div
								data-testid="curtain-preloader"
								class="flex flex-col items-center justify-center py-1.5"
								aria-live="polite"
							>
								<div class="flex w-full items-center justify-between font-mono-tabular text-xs font-bold tracking-[0.2em] text-ink-brand uppercase">
									<span>Menyiapkan Undangan</span>
									<span>{String(progress).padStart(2, '0')}%</span>
								</div>
								<div class="mt-2 h-1.5 w-full overflow-hidden border border-ink-brand/35 bg-surface/80">
									<div
										class="h-full bg-ink-brand transition-all duration-75"
										style="width: {progress}%"
									></div>
								</div>
							</div>
						{:else}
							<button
								type="button"
								onclick={handleOpenCurtain}
								disabled={isLifting}
								data-testid="open-invitation-btn"
								class="
									inline-flex min-h-12 w-full items-center justify-center gap-3
									bg-ink-brand px-7 py-3.5 text-sm font-bold tracking-[0.18em]
									text-surface uppercase shadow-xs transition-all
									hover:bg-ink-primary active:translate-y-px disabled:opacity-70
								"
							>
								<Icon name="envelope-open" size={19} />
								<span>{isLifting ? 'Membuka Tirai...' : 'Lihat Undangan'}</span>
								<Icon name="arrow-up" size={16} />
							</button>
						{/if}
					</div>
				</div>
			</div>

			<!-- Bottom Curtain Rail Indicator -->
			<div
				data-curtain-line
				class="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-2 border-t border-ink-brand/40 bg-surface/50 px-2.5 py-2 backdrop-blur-[2px] sm:px-3"
			>
				<span class="font-mono-tabular text-[10px] font-semibold tracking-[0.12em] whitespace-nowrap text-ink-primary uppercase sm:text-xs sm:tracking-[0.18em]">
					{COUPLE.groom.nickname} &amp; {COUPLE.bride.nickname} / DENPASAR, BALI
				</span>
				<span class="font-mono-tabular text-[10px] font-bold tracking-[0.12em] whitespace-nowrap text-ink-brand uppercase sm:text-xs sm:tracking-[0.18em]">
					{isReady ? 'Siap Dibuka' : 'Memuat Aset...'}
				</span>
			</div>
		</div>
	</div>
{/if}
