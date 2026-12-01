<script lang="ts">
	/**
	 * CurtainGate — Double-door invitation gate with monogram seal.
	 * Pure CSS motion. Doors part horizontally, revealing HeroSection underneath.
	 */
	import { COUPLE } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import { liteMode, prefersReducedMotion } from '#lib/stores/performance.svelte.ts';

	interface Props {
		guestName: string | null;
		onStartAudio: () => void;
		onCurtainOpened: () => void;
	}

	let { guestName, onStartAudio, onCurtainOpened }: Props = $props();

	const displayGuest = $derived(guestName ?? 'Tamu Undangan');
	const initialGroom = $derived((COUPLE.groom.nickname ?? 'G').trim().charAt(0).toUpperCase());
	const initialBride = $derived((COUPLE.bride.nickname ?? 'B').trim().charAt(0).toUpperCase());

	let progress = $state(0);
	let isReady = $state(false);
	let isLifting = $state(false);
	let isDismissed = $state(false);
	let reducedMotion = $state(false);

	const isLite = $derived(liteMode.active || reducedMotion);

	// Progress ring geometry (r = 44)
	const RING_C = 2 * Math.PI * 44;
	const ringOffset = $derived(RING_C * (1 - progress / 100));

	let openTimer: ReturnType<typeof setTimeout> | null = null;
	let dismissTimer: ReturnType<typeof setTimeout> | null = null;

	// Lock scroll while the gate covers the viewport
	$effect(() => {
		if (typeof document === 'undefined') return;
		const html = document.documentElement;
		const body = document.body;
		const lock = !isDismissed;

		html.style.overflow = lock ? 'hidden' : '';
		html.style.overscrollBehavior = lock ? 'none' : '';
		body.style.overflow = lock ? 'hidden' : '';
		body.style.overscrollBehavior = lock ? 'none' : '';

		return () => {
			html.style.overflow = '';
			html.style.overscrollBehavior = '';
			body.style.overflow = '';
			body.style.overscrollBehavior = '';
		};
	});

	// Readiness: fonts + minimum choreography window
	$effect(() => {
		if (typeof window === 'undefined') return;
		reducedMotion = prefersReducedMotion();

		let cancelled = false;
		const startTime = performance.now();
		const minDuration = 1500;

		const tickInterval = setInterval(() => {
			if (cancelled || isReady) return;
			const elapsed = performance.now() - startTime;
			const target = Math.min(96, Math.floor((elapsed / minDuration) * 96));
			if (target > progress) progress = target;
		}, 35);

		const fontsPromise =
			'fonts' in document ? document.fonts.ready.catch(() => undefined) : Promise.resolve();
		const minWaitPromise = new Promise<void>((resolve) => setTimeout(resolve, minDuration));
		const maxCeilingPromise = new Promise<void>((resolve) => setTimeout(resolve, 2300));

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
			if (openTimer) clearTimeout(openTimer);
			if (dismissTimer) clearTimeout(dismissTimer);
		};
	});

	function handleOpenCurtain() {
		if (isLifting || isDismissed) return;
		isLifting = true;

		// Audio must start inside the synchronous click gesture
		onStartAudio();

		if (prefersReducedMotion()) {
			isDismissed = true;
			onCurtainOpened();
			return;
		}

		if (liteMode.active) {
			onCurtainOpened();
			dismissTimer = setTimeout(() => {
				isDismissed = true;
			}, 300);
			return;
		}

		// Doors start parting at 260ms (1.1s). Hero reveal fires as the gap widens.
		openTimer = setTimeout(() => {
			if (!isDismissed) onCurtainOpened();
		}, 760);

		dismissTimer = setTimeout(() => {
			isDismissed = true;
		}, 1450);
	}
</script>

{#if !isDismissed}
	<div
		data-testid="curtain-gate-overlay"
		data-lifting={isLifting ? 'true' : 'false'}
		data-lite={isLite ? 'true' : 'false'}
		role="dialog"
		aria-modal="true"
		aria-labelledby="curtain-couple-title"
		class="gate-root fixed inset-0 z-50 h-dvh w-screen touch-none overflow-hidden overscroll-none select-none"
	>
		<!-- Left & right door leaves. Artwork is split across both so it reads as one picture. -->
		<div aria-hidden="true" class="gate-door gate-door-left"></div>
		<div aria-hidden="true" class="gate-door gate-door-right"></div>

		<!-- Stage -->
		<div
			class="gate-stage relative z-20 flex h-full w-full flex-col items-center justify-center px-6 py-10 text-center"
		>
			<!-- Double hairline frame -->
			<div
				aria-hidden="true"
				class="gate-frame pointer-events-none absolute inset-4 border border-ink-brand/30 sm:inset-8"
			></div>
			<div
				aria-hidden="true"
				class="gate-frame pointer-events-none absolute inset-5.5 border border-ink-brand/15 sm:inset-10"
			></div>
			<span
				aria-hidden="true"
				class="gate-frame absolute top-4 left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-ink-brand sm:top-8"
			></span>
			<span
				aria-hidden="true"
				class="gate-frame absolute bottom-4 left-1/2 size-1.5 -translate-x-1/2 translate-y-1/2 rotate-45 bg-ink-brand sm:bottom-8"
			></span>

			<div class="relative flex w-full max-w-2xl flex-col items-center">
				<!-- Eyebrow -->
				<p
					class="gate-rise font-display text-[10px] tracking-[0.5em] text-ink-brand uppercase sm:text-[11px]"
					style="--d: 200ms;"
				>
					Pernikahan
				</p>

				<!-- Names -->
				<h2
					id="curtain-couple-title"
					class="mt-7 font-editorial font-light text-ink-primary italic sm:mt-9"
				>
					<span class="block overflow-hidden px-2 pb-2">
						<span
							class="gate-name block text-[clamp(3.25rem,16vw,5.75rem)] leading-[0.95]"
							style="--d: 320ms;"
						>
							{COUPLE.groom.nickname}
						</span>
					</span>

					<span
						class="gate-rise my-1 flex items-center justify-center gap-5 text-ink-brand sm:my-2"
						style="--d: 560ms;"
					>
						<span class="gate-line h-px w-12 bg-accent-cinnamon/70 sm:w-20" aria-hidden="true"></span>
						<span class="text-3xl font-normal sm:text-4xl">&amp;</span>
						<span class="gate-line h-px w-12 bg-accent-cinnamon/70 sm:w-20" aria-hidden="true"></span>
					</span>

					<span class="block overflow-hidden px-2 pb-2">
						<span
							class="gate-name block text-[clamp(3.25rem,16vw,5.75rem)] leading-[0.95]"
							style="--d: 440ms;"
						>
							{COUPLE.bride.nickname}
						</span>
					</span>
				</h2>
				
				<!-- Full names, quiet -->
				<div
					class="gate-rise mt-5 flex flex-col items-center gap-1.5 font-display text-[10px] tracking-[0.18em] text-ink-secondary uppercase sm:flex-row sm:gap-3 sm:text-xs sm:tracking-[0.28em]"
					style="--d: 680ms;"
				>
					<span class="whitespace-nowrap">{COUPLE.groom.fullName}</span>
					<span class="hidden text-accent-cinnamon sm:inline" aria-hidden="true">·</span>
					<span class="whitespace-nowrap">{COUPLE.bride.fullName}</span>
				</div>

				<!-- Guest -->
				<div class="gate-rise mt-9 sm:mt-11" style="--d: 800ms;">
					<p
						data-testid="curtain-salutation"
						class="font-editorial text-base text-ink-secondary italic sm:text-lg"
					>
						Kepada Yth. Bapak / Ibu / Saudara/i
					</p>
					<p
						data-testid="curtain-guest-name"
						class="mt-1.5 font-editorial text-3xl leading-tight font-medium wrap-break-word text-ink-primary sm:text-4xl"
					>
						{displayGuest}
					</p>
				</div>

				<!-- Seal: preloader ring, then the open button -->
				<div class="gate-rise mt-9 flex flex-col items-center sm:mt-11" style="--d: 940ms;">
					{#if !isReady}
						<div
							data-testid="curtain-preloader"
							role="status"
							aria-live="polite"
							class="seal seal-idle"
						>
							<svg viewBox="0 0 100 100" class="absolute inset-0 size-full -rotate-90" aria-hidden="true">
								<circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" stroke-opacity="0.18" stroke-width="1" />
								<circle
									cx="50"
									cy="50"
									r="44"
									fill="none"
									stroke="currentColor"
									stroke-width="1.25"
									stroke-linecap="round"
									stroke-dasharray={RING_C}
									stroke-dashoffset={ringOffset}
									class="transition-[stroke-dashoffset] duration-100 ease-linear"
								/>
							</svg>
							<span class="seal-mono" aria-hidden="true">{initialGroom}<i>&amp;</i>{initialBride}</span>
							<span class="sr-only">Menyiapkan undangan</span>
						</div>
						<p class="mt-4 font-editorial text-sm text-ink-secondary/80 italic">Menyiapkan undangan…</p>
					{:else}
						<button
							type="button"
							onclick={handleOpenCurtain}
							disabled={isLifting}
							data-testid="open-invitation-btn"
							aria-label="Buka undangan"
							class="seal seal-ready group"
						>
							<svg viewBox="0 0 100 100" class="absolute inset-0 size-full" aria-hidden="true">
								<circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1" />
							</svg>
							<span class="seal-mono" aria-hidden="true">{initialGroom}<i>&amp;</i>{initialBride}</span>
						</button>
						<span
							class="gate-cta-label mt-4 inline-flex items-center gap-2 font-display text-[10px] tracking-[0.4em] text-ink-brand uppercase sm:text-[11px]"
						>
							<Icon name="envelope-open" size={14} />
							{isLifting ? 'Membuka' : 'Buka Undangan'}
						</span>
					{/if}
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	.gate-root {
		--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
		--ease-door: cubic-bezier(0.76, 0, 0.24, 1);
		--ease-exit: cubic-bezier(0.55, 0, 1, 0.45);
		--linen: #f4ece2;
		--alabaster: #faf6f0;
	}

	/* ---------- Doors ---------- */
	.gate-door {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 50.2%; /* tiny overlap hides the seam */
		z-index: 10;
		overflow: hidden;
		background:
			radial-gradient(120% 90% at 50% 45%, var(--alabaster) 0%, var(--linen) 100%);
	}
	.gate-door-left {
		left: 0;
		box-shadow: 1px 0 0 rgba(142, 65, 46, 0.35);
	}
	.gate-door-right {
		right: 0;
		box-shadow: -1px 0 0 rgba(142, 65, 46, 0.35);
	}
	/* Artwork spans both leaves */
	.gate-door::before {
		content: '';
		position: absolute;
		inset: 0;
		background-image: url('/asset_overlay_3.webp');
		background-size: 199.6% 100%;
		background-repeat: no-repeat;
		mix-blend-mode: multiply;
		opacity: 0.4;
	}
	.gate-door-left::before {
		background-position: left center;
	}
	.gate-door-right::before {
		background-position: right center;
	}
	/* Soft vignette so type stays crisp */
	.gate-door::after {
		content: '';
		position: absolute;
		inset: 0;
		background: radial-gradient(
			ellipse at center,
			rgba(250, 246, 240, 0.7) 0%,
			rgba(244, 236, 226, 0.35) 70%,
			rgba(230, 206, 188, 0.35) 100%
		);
	}
	.gate-root[data-lite='true'] .gate-door::before {
		opacity: 0.22;
		mix-blend-mode: normal;
	}

	/* ---------- Seal ---------- */
	.seal {
		position: relative;
		display: grid;
		place-items: center;
		width: 5.25rem;
		height: 5.25rem;
		border-radius: 9999px;
		color: var(--ink-brand);
	}
	.seal-ready {
		background: radial-gradient(circle at 35% 30%, #a65540 0%, #8e412e 55%, #6e2f20 100%);
		color: var(--alabaster);
		box-shadow:
			0 10px 24px -10px rgba(110, 47, 32, 0.65),
			inset 0 1px 0 rgba(255, 255, 255, 0.18);
		transition:
			transform 0.5s var(--ease-out),
			box-shadow 0.5s var(--ease-out);
		cursor: pointer;
	}
	.seal-ready:active {
		transform: scale(0.97);
	}
	.seal-ready:focus-visible {
		outline: 1px solid var(--ink-brand);
		outline-offset: 5px;
	}
	.seal-ready:disabled {
		opacity: 0.85;
	}
	.seal-mono {
		position: relative;
		font-family: var(--font-editorial);
		font-style: italic;
		font-size: 1.5rem;
		line-height: 1;
		letter-spacing: 0.02em;
	}
	.seal-mono i {
		font-size: 0.8em;
		margin: 0 0.08em;
		opacity: 0.75;
	}

	/* ---------- Entrance ---------- */
	.gate-root:not([data-lite='true']) .gate-frame {
		animation: gate-fade 1.4s var(--ease-out) 60ms both;
	}
	.gate-root:not([data-lite='true']) .gate-rise {
		animation: gate-rise 0.95s var(--ease-out) var(--d, 0ms) both;
	}
	.gate-root:not([data-lite='true']) .gate-name {
		animation: gate-name 1.15s var(--ease-out) var(--d, 0ms) both;
	}
	.gate-root:not([data-lite='true']) .gate-line {
		transform-origin: center;
		animation: gate-line 1.1s var(--ease-out) 640ms both;
	}
	.gate-root:not([data-lite='true']) .seal-ready,
	.gate-root:not([data-lite='true']) .gate-cta-label {
		animation: gate-fade 0.7s var(--ease-out) both;
	}

	@keyframes gate-fade {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes gate-rise {
		from {
			opacity: 0;
			transform: translate3d(0, 14px, 0);
		}
		to {
			opacity: 1;
			transform: translate3d(0, 0, 0);
		}
	}
	@keyframes gate-name {
		from {
			opacity: 0;
			transform: translate3d(0, 105%, 0);
		}
		to {
			opacity: 1;
			transform: translate3d(0, 0, 0);
		}
	}
	@keyframes gate-line {
		from {
			transform: scaleX(0);
		}
		to {
			transform: scaleX(1);
		}
	}

	@media (hover: hover) and (pointer: fine) {
		.gate-root:not([data-lite='true']) .seal-ready:hover {
			transform: scale(1.04);
			box-shadow:
				0 14px 30px -10px rgba(110, 47, 32, 0.7),
				inset 0 1px 0 rgba(255, 255, 255, 0.22);
		}
	}

	/* ---------- Opening: stage fades, doors part ---------- */
	.gate-root[data-lifting='true']:not([data-lite='true']) .gate-stage {
		will-change: transform, opacity;
		animation: gate-stage-exit 0.4s var(--ease-exit) forwards;
	}
	.gate-root[data-lifting='true']:not([data-lite='true']) .gate-door-left {
		will-change: transform;
		animation: gate-part-left 1.1s var(--ease-door) 260ms forwards;
	}
	.gate-root[data-lifting='true']:not([data-lite='true']) .gate-door-right {
		will-change: transform;
		animation: gate-part-right 1.1s var(--ease-door) 260ms forwards;
	}

	.gate-root[data-lifting='true'][data-lite='true'] {
		animation: gate-lite-fade 0.28s ease-out forwards;
	}

	@keyframes gate-stage-exit {
		to {
			opacity: 0;
			transform: scale(0.985);
		}
	}
	@keyframes gate-part-left {
		to {
			transform: translate3d(-101%, 0, 0);
		}
	}
	@keyframes gate-part-right {
		to {
			transform: translate3d(101%, 0, 0);
		}
	}
	@keyframes gate-lite-fade {
		to {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.gate-root * {
			animation: none !important;
			transition: none !important;
		}
	}
</style>
