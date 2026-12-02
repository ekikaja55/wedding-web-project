<script lang="ts">
	/**
	 * #event — Countdown & Schedule
	 * Pure CSS choreography (one-time IntersectionObserver reveal),
	 * tabular-numeral countdown synced to server time, compositor-only watermark parallax.
	 */
	import { EVENT, EVENT_STARTS_AT_MS, buildGoogleCalendarUrl } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import BotanicalArt from '#lib/components/icons/BotanicalArt.svelte';
	import { observeSectionLit } from '#lib/stores/performance.svelte.ts';

	interface Props {
		serverNow: number;
	}

	let { serverNow }: Props = $props();

	let currentNow = $state(0);
	let sectionEl = $state<HTMLElement | null>(null);
	let hasRevealed = $state(false);
	let isLit = $state(false);

	// Server-synced clock
	$effect(() => {
		const clockOffset = serverNow - Date.now();
		currentNow = Date.now() + clockOffset;

		const interval = setInterval(() => {
			currentNow = Date.now() + clockOffset;
		}, 1000);

		return () => clearInterval(interval);
	});

	// Reveal once
	$effect(() => {
		if (typeof window === 'undefined' || !sectionEl) return;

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

	const effectiveNow = $derived(currentNow > 0 ? currentNow : serverNow);
	const remainingMs = $derived(Math.max(0, EVENT_STARTS_AT_MS - effectiveNow));
	const isReached = $derived(remainingMs <= 0);

	const countdown = $derived.by(() => {
		const totalSeconds = Math.floor(remainingMs / 1000);
		const pad = (n: number) => String(n).padStart(2, '0');
		return {
			days: pad(Math.floor(totalSeconds / 86400)),
			hours: pad(Math.floor((totalSeconds % 86400) / 3600)),
			minutes: pad(Math.floor((totalSeconds % 3600) / 60)),
			seconds: pad(totalSeconds % 60)
		};
	});

	const units = $derived([
		{ value: countdown.days, label: 'Hari' },
		{ value: countdown.hours, label: 'Jam' },
		{ value: countdown.minutes, label: 'Menit' },
		{ value: countdown.seconds, label: 'Detik', tick: true }
	]);

	const googleCalendarUrl = buildGoogleCalendarUrl();
</script>

<section
	bind:this={sectionEl}
	id="event"
	aria-labelledby="event-heading"
	data-revealed={hasRevealed ? 'true' : 'false'}
	class="event-section relative z-10 w-full overflow-clip px-6 py-24 sm:px-10 sm:py-32 lg:px-14"
>
	<!-- Watermark numeral, lit by the ribbon -->
	<div
		aria-hidden="true"
		class="event-watermark arch-watermark-numeral pointer-events-none absolute top-10 left-4 z-0 font-display text-[6rem] leading-none font-normal select-none sm:text-[12rem] lg:left-12 lg:text-[16rem] {isLit
			? 'is-lit'
			: ''}"
	>
		02
	</div>

	<div class="relative z-10 mx-auto max-w-5xl">
		<!-- Header -->
		<header class="flex flex-col items-center text-center">
			<p
				data-rv
				style="--d: 0ms;"
				class="font-display text-[0.8125rem] font-semibold tracking-[0.2em] text-ink-brand uppercase sm:text-sm sm:tracking-[0.32em]"
			>
				Hari Bahagia
			</p>

			<h2
				id="event-heading"
				class="mt-6 font-editorial text-[clamp(2.5rem,9vw,4.5rem)] leading-[1.02] font-normal text-ink-primary italic"
			>
				<span class="block overflow-hidden px-2 pb-2">
					<span data-rv-mask style="--d: 120ms;" class="block">Menghitung hari</span>
				</span>
			</h2>

			<span
				data-rv-line
				style="--d: 360ms;"
				class="mt-8 block h-px w-24 bg-accent-cinnamon/70 sm:w-40"
				aria-hidden="true"
			></span>
		</header>

		<!-- Countdown: large numerals, no boxes -->
		<div class="mt-16 sm:mt-20">
			<div
				data-testid="countdown-timer"
				role="timer"
				aria-label="Hitung mundur menuju 13 Desember 2026 pukul 09:00 WITA"
				class="mx-auto flex max-w-3xl items-start justify-center"
			>
				{#each units as unit, i (unit.label)}
					<div
						data-rv
						style="--d: {420 + i * 90}ms;"
						class="flex min-w-0 flex-1 flex-col items-center"
					>
						<span
							class="event-digit font-editorial text-[clamp(2.75rem,12vw,5.5rem)] leading-none font-normal text-ink-primary tabular-nums"
						>
							{#if unit.tick}
								{#key unit.value}
									<span class="event-tick inline-block">{unit.value}</span>
								{/key}
							{:else}
								{unit.value}
							{/if}
						</span>
						<span
							class="mt-4 font-display text-[0.8125rem] font-semibold tracking-[0.14em] text-ink-brand uppercase sm:text-sm sm:tracking-[0.2em]"
						>
							{unit.label}
						</span>
					</div>

					{#if i < units.length - 1}
						<span
							aria-hidden="true"
							data-rv
							style="--d: {460 + i * 90}ms;"
							class="font-editorial text-[clamp(1.75rem,7vw,3.5rem)] leading-none font-light text-accent-cinnamon/60 italic"
						>
							:
						</span>
					{/if}
				{/each}
			</div>

			<p
				data-rv
				style="--d: 820ms;"
				class="mt-10 text-center font-sans text-base font-medium text-ink-secondary sm:text-lg"
			>
				{#if isReached}
					Acara telah berlangsung
				{:else}
					Menuju akad &amp; resepsi, waktu setempat ({EVENT.timeZoneLabel})
				{/if}
			</p>
		</div>

		<!-- Schedule: open, two-column, hairline framed -->
		<div data-rv style="--d: 0ms;" class="mx-auto mt-24 max-w-3xl sm:mt-32">
			<span
				data-rv-line
				style="--d: 0ms;"
				class="mx-auto block h-px w-full bg-ink-brand/30"
				aria-hidden="true"
			></span>

			<div class="relative grid grid-cols-1 gap-y-10 py-12 text-center sm:grid-cols-2 sm:gap-x-12 sm:py-16">
				<!-- Botanical, very quiet -->
				<div
					aria-hidden="true"
					class="pointer-events-none absolute top-4 left-1/2 hidden -translate-x-1/2 text-accent-cinnamon/20 sm:block"
				>
					<BotanicalArt variant="rose-boutonniere" size={96} flip={true} />
				</div>

				<div class="sm:pt-16 sm:text-right">
					<p
						class="font-display text-[0.8125rem] font-semibold tracking-[0.18em] text-ink-brand uppercase sm:text-sm sm:tracking-[0.28em]"
					>
						Hari &amp; Tanggal
					</p>
					<p class="mt-4 font-editorial text-3xl leading-tight font-semibold text-ink-primary sm:text-4xl">
						{EVENT.displayDate}
					</p>
					<p class="mt-3 font-sans text-base font-medium text-ink-secondary sm:text-lg">
						Pukul {EVENT.displayTime}
					</p>
				</div>
			</div>

			<span
				data-rv-line
				style="--d: 120ms;"
				class="mx-auto block h-px w-full bg-ink-brand/30"
				aria-hidden="true"
			></span>
		</div>

		<!-- Actions -->
		<div
			data-rv
			style="--d: 0ms;"
			class="mt-12 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-10"
		>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a
				href={googleCalendarUrl}
				target="_blank"
				rel="external noopener noreferrer"
				class="event-cta group inline-flex min-h-14 items-center justify-center gap-3 rounded-full border border-ink-brand bg-surface/90 px-7 py-3 font-sans text-base font-semibold tracking-[0.02em] text-ink-brand transition-colors duration-500 hover:bg-ink-brand hover:text-surface focus-visible:bg-ink-brand focus-visible:text-surface active:bg-ink-brand active:text-surface"
			>
				<Icon name="calendar" size={18} />
				<span>Simpan ke Kalender</span>
			</a>

			<a
				href="#location"
				class="event-link group inline-flex min-h-12 items-center gap-2 font-sans text-base font-medium text-ink-brand transition-colors hover:text-ink-primary sm:text-lg"
			>
				<span class="border-b border-ink-brand/60 pb-0.5 group-hover:border-ink-primary">
					Lihat peta &amp; petunjuk arah
				</span>
				<span class="event-link-arrow inline-flex">
					<Icon name="arrow-down" size={18} />
				</span>
			</a>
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
	.event-section {
		--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
		--ease-editorial: cubic-bezier(0.19, 1, 0.22, 1);
	}

	/* ---------- Initial states -> data-revealed ---------- */
	.event-section [data-rv] {
		opacity: 0;
		transform: translate3d(0, 18px, 0);
		transition:
			transform 1s var(--ease-out) var(--d, 0ms),
			opacity 0.9s ease-out var(--d, 0ms);
	}
	.event-section[data-revealed='true'] [data-rv] {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.event-section [data-rv-mask] {
		opacity: 0.001;
		transform: translate3d(0, 108%, 0);
		transition:
			transform 1.2s var(--ease-editorial) var(--d, 0ms),
			opacity 0.6s ease-out var(--d, 0ms);
	}
	.event-section[data-revealed='true'] [data-rv-mask] {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.event-section [data-rv-line] {
		transform: scaleX(0);
		transform-origin: center;
		transition: transform 1.2s var(--ease-out) var(--d, 0ms);
	}
	.event-section[data-revealed='true'] [data-rv-line] {
		transform: scaleX(1);
	}

	/* ---------- Countdown ---------- */
	.event-digit {
		font-variant-numeric: tabular-nums lining-nums;
	}

	/* Seconds: a soft fade-rise each tick (CSS only, no JS tween) */
	.event-section .event-tick {
		animation: event-tick 0.45s var(--ease-out) both;
	}
	@keyframes event-tick {
		from {
			opacity: 0.35;
			transform: translate3d(0, 6px, 0);
		}
		to {
			opacity: 1;
			transform: translate3d(0, 0, 0);
		}
	}

	/* ---------- Links ---------- */
	.event-cta:focus-visible,
	.event-link:focus-visible {
		outline: 1px solid var(--ink-brand);
		outline-offset: 4px;
	}
	.event-link-arrow {
		transition: transform 0.4s var(--ease-out);
	}
	@media (hover: hover) and (pointer: fine) {
		.event-section .event-link:hover .event-link-arrow {
			transform: translateY(3px);
		}
	}

	/* ---------- Watermark parallax (desktop, compositor only) ---------- */
	@supports (animation-timeline: view()) {
		@media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
			.event-section {
				view-timeline-name: --event-stage;
				view-timeline-axis: block;
			}
			.event-section .event-watermark {
				animation: event-watermark-scroll linear both;
				animation-timeline: --event-stage;
				animation-range: cover 0% cover 100%;
			}
		}
	}
	@keyframes event-watermark-scroll {
		from {
			translate: 0 8%;
		}
		to {
			translate: 0 -22%;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.event-section [data-rv],
		.event-section [data-rv-mask],
		.event-section [data-rv-line],
		.event-section .event-watermark,
		.event-section .event-tick,
		.event-section .event-link-arrow {
			opacity: 1 !important;
			transform: none !important;
			translate: none !important;
			transition: none !important;
			animation: none !important;
		}
	}
</style>
