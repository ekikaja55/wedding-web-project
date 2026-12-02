<script lang="ts">
	/**
	 * #hero: Centered Editorial Invitation Poster
	 * Pure CSS choreography (split-mask names, drawn hairlines, soft rises),
	 * floral ornaments drawn in on reveal, subtle scroll parallax on desktop.
	 */
	import { COUPLE, EVENT } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import BotanicalArt from '#lib/components/icons/BotanicalArt.svelte';
	import FloralOrnament from '#lib/components/icons/FloralOrnament.svelte';
	import { observeSectionLit } from '#lib/stores/performance.svelte.ts';

	interface Props {
		guestName: string | null;
		curtainOpened: boolean;
	}

	let { guestName, curtainOpened }: Props = $props();

	const displayGuest = $derived(guestName ?? 'Tamu Undangan');

	let sectionEl = $state<HTMLElement | null>(null);
	let hasRevealed = $state(false);
	let isLit = $state(true);

	// 1. Start entrance choreography once the curtain opens
	$effect(() => {
		if (typeof window === 'undefined') return;

		if (!curtainOpened || hasRevealed) return;

		let raf2 = 0;
		const raf1 = requestAnimationFrame(() => {
			raf2 = requestAnimationFrame(() => {
				hasRevealed = true;
			});
		});

		return () => {
			cancelAnimationFrame(raf1);
			if (raf2) cancelAnimationFrame(raf2);
		};
	});

	// 2. Section illumination
	$effect(() => {
		if (typeof window === 'undefined' || !sectionEl) return;
		return observeSectionLit(sectionEl, (lit) => {
			isLit = lit;
		});
	});
</script>

<section
	bind:this={sectionEl}
	id="hero"
	aria-labelledby="hero-heading"
	data-revealed={hasRevealed ? 'true' : 'false'}
	data-lit={isLit ? 'true' : 'false'}
	class="hero-section relative z-10 flex min-h-dvh w-full flex-col items-center justify-center overflow-clip px-6 pt-20 pb-16 text-center sm:px-10 sm:pt-16"
>
	<!-- Hairline frame, echoing the gate -->
	<div
		aria-hidden="true"
		data-hero-reveal
		style="--reveal-delay: 0ms;"
		class="pointer-events-none absolute inset-4 border border-ink-brand/25 sm:inset-8"
	></div>

	<!-- Botanical pair (mirrored), very quiet -->
	<div
		aria-hidden="true"
		data-hero-reveal
		style="--reveal-delay: 500ms;"
		class="hero-botanical pointer-events-none absolute top-6 left-6 text-accent-cinnamon/20 sm:top-10 sm:left-10"
	>
		<BotanicalArt variant="rose-boutonniere" size={132} />
	</div>
	<div
		aria-hidden="true"
		data-hero-reveal
		style="--reveal-delay: 560ms;"
		class="hero-botanical pointer-events-none absolute right-6 bottom-6 -scale-100 text-accent-cinnamon/20 sm:right-10 sm:bottom-10"
	>
		<BotanicalArt variant="rose-boutonniere" size={132} />
	</div>

	<!-- Floral corner sprays: complete the four corners -->
	<div
		aria-hidden="true"
		data-hero-reveal
		style="--reveal-delay: 620ms; --orn-delay: 1000ms;"
		class="pointer-events-none absolute top-6 right-6 -scale-x-100 text-accent-cinnamon/45 sm:top-10 sm:right-10"
	>
		<FloralOrnament variant="corner" size={112} class="sm:size-32" />
	</div>
	<div
		aria-hidden="true"
		data-hero-reveal
		style="--reveal-delay: 680ms; --orn-delay: 1100ms;"
		class="pointer-events-none absolute bottom-6 left-6 -scale-y-100 text-accent-cinnamon/45 sm:bottom-10 sm:left-10"
	>
		<FloralOrnament variant="corner" size={112} class="sm:size-32" />
	</div>

	<div class="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center">
		<!-- Blessing -->
		<p
			data-hero-reveal
			style="--reveal-delay: 120ms;"
			class="max-w-md font-editorial text-[1.375rem] leading-snug font-semibold text-ink-secondary italic sm:text-2xl"
		>
			Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta&apos;ala
		</p>

		<!-- Eyebrow -->
		<div data-hero-reveal style="--reveal-delay: 200ms;" class="mt-8 sm:mt-10">
			<p
				class="font-display text-[0.8125rem] font-semibold tracking-[0.2em] text-ink-brand uppercase sm:text-sm sm:tracking-[0.32em]"
			>
				Pernikahan
			</p>
		</div>

		<!-- Names -->
		<div class="hero-names-parallax w-full">
			<h1
				id="hero-heading"
				class="mt-6 font-editorial font-normal text-ink-primary italic sm:mt-8"
			>
				<span class="block overflow-hidden px-2 pb-3">
					<span
						data-hero-mask-inner
						style="--mask-delay: 260ms;"
						class="block text-[clamp(3.75rem,19vw,7.5rem)] leading-[0.92]"
					>
						{COUPLE.groom.nickname}
					</span>
				</span>

				<span
					data-hero-reveal
					style="--reveal-delay: 520ms;"
					class="my-1 flex items-center justify-center gap-5 text-ink-brand sm:my-2 sm:gap-8"
				>
					<span
						data-hero-line
						data-origin="right"
						style="--line-delay: 560ms;"
						class="h-px w-14 bg-accent-cinnamon/70 sm:w-28"
						aria-hidden="true"
					></span>
					<span class="text-3xl font-normal sm:text-5xl">&amp;</span>
					<span
						data-hero-line
						style="--line-delay: 560ms;"
						class="h-px w-14 bg-accent-cinnamon/70 sm:w-28"
						aria-hidden="true"
					></span>
				</span>

				<span class="block overflow-hidden px-2 pb-3">
					<span
						data-hero-mask-inner
						style="--mask-delay: 380ms;"
						class="block text-[clamp(3.75rem,19vw,7.5rem)] leading-[0.92]"
					>
						{COUPLE.bride.nickname}
					</span>
				</span>
			</h1>
		</div>

		<!-- Full names -->
		<div
			data-hero-reveal
			style="--reveal-delay: 640ms;"
			class="mt-5 flex flex-col items-center gap-1.5 font-display text-sm font-semibold tracking-[0.1em] text-ink-secondary uppercase sm:flex-row sm:gap-3 sm:tracking-[0.18em]"
		>
			<span class="sm:whitespace-nowrap">{COUPLE.groom.fullName}</span>
			<span class="hidden text-accent-cinnamon sm:inline" aria-hidden="true">·</span>
			<span class="sm:whitespace-nowrap">{COUPLE.bride.fullName}</span>
		</div>

		<!-- Floral divider -->
		<div
			aria-hidden="true"
			data-hero-reveal
			style="--reveal-delay: 700ms; --orn-delay: 900ms;"
			class="mt-8 text-accent-cinnamon/80 sm:mt-10"
		>
			<FloralOrnament variant="divider" size={240} class="sm:w-72 sm:h-12" />
		</div>

		<!-- Event details: one open row, no boxes -->
		<div
			data-hero-reveal
			style="--reveal-delay: 760ms;"
			class="mt-8 w-full max-w-3xl sm:mt-10"
		>
			<span
				data-hero-line
				style="--line-delay: 780ms;"
				class="mx-auto block h-px w-full bg-ink-brand/30"
				aria-hidden="true"
			></span>

			<dl
				class="grid grid-cols-1 divide-y divide-ink-brand/20 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
			>
				<div class="px-4 py-6 sm:py-7">
					<dt
						class="font-display text-[0.8125rem] font-semibold tracking-[0.16em] text-ink-brand uppercase sm:text-sm sm:tracking-[0.24em]"
					>
						Tanggal
					</dt>
					<dd class="mt-3 font-editorial text-3xl leading-none font-semibold text-ink-primary">
						{EVENT.displayDate.split(', ')[1]}
					</dd>
					<dd class="mt-2 font-sans text-base font-medium text-ink-secondary sm:text-lg">
						{EVENT.displayDate.split(', ')[0]}
					</dd>
				</div>
				<div class="px-4 py-6 sm:py-7">
					<dt
						class="font-display text-[0.8125rem] font-semibold tracking-[0.16em] text-ink-brand uppercase sm:text-sm sm:tracking-[0.24em]"
					>
						Waktu
					</dt>
					<dd class="mt-3 font-editorial text-3xl leading-none font-semibold text-ink-primary">
						{EVENT.displayTime}
					</dd>
				</div>
				<div class="px-4 py-6 sm:py-7">
					<dt
						class="font-display text-[0.8125rem] font-semibold tracking-[0.16em] text-ink-brand uppercase sm:text-sm sm:tracking-[0.24em]"
					>
						Lokasi
					</dt>
					<dd class="mt-3 font-editorial text-3xl leading-none font-semibold text-ink-primary">
						Erlangga 2
					</dd>
					<dd class="mt-2 font-sans text-base font-medium text-ink-secondary sm:text-lg">
						Denpasar Barat 80113
					</dd>
				</div>
			</dl>

			<span
				data-hero-line
				data-origin="right"
				style="--line-delay: 860ms;"
				class="mx-auto block h-px w-full bg-ink-brand/30"
				aria-hidden="true"
			></span>
		</div>

		<!-- Guest: plain letter-style text -->
		<div data-hero-reveal style="--reveal-delay: 900ms;" class="mt-12 sm:mt-14">
			<p class="font-sans text-base font-medium text-ink-secondary sm:text-lg">
				Kepada Yth. Bapak / Ibu / Saudara/i
			</p>
			<p
				data-testid="guest-name"
				class="mt-1.5 font-editorial text-3xl leading-tight font-semibold wrap-break-word text-ink-primary sm:text-5xl"
			>
				{displayGuest}
			</p>
			<p class="mt-1 font-sans text-base font-medium text-ink-secondary sm:text-lg">Di Tempat</p>
		</div>

		<!-- Honor line -->
		<p
			data-hero-reveal
			style="--reveal-delay: 1000ms;"
			class="mt-8 max-w-lg font-sans text-[1.0625rem] leading-relaxed text-ink-secondary sm:text-lg"
		>
			Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu berkenan hadir
			memberikan doa restu.
		</p>

		<!-- CTA -->
		<div data-hero-reveal style="--reveal-delay: 1100ms;" class="mt-10">
			<a
				href="#couple"
				class="hero-cta group relative inline-flex min-h-14 items-center gap-4 rounded-full bg-ink-brand py-2 pr-2 pl-8 font-sans text-base font-semibold tracking-[0.02em] text-surface transition-colors duration-500 hover:bg-ink-primary focus-visible:bg-ink-primary active:bg-ink-primary"
			>
				<!-- Outer ring -->
				<span
					aria-hidden="true"
					class="hero-cta-ring pointer-events-none absolute -inset-1.5 rounded-full border border-ink-brand/35"
				></span>

				<span>Telusuri Acara</span>

				<!-- Seal arrow -->
				<span
					class="relative grid size-10 place-items-center overflow-hidden rounded-full bg-surface text-ink-brand"
				>
					<span
						aria-hidden="true"
						class="pointer-events-none absolute inset-[3px] rounded-full border border-ink-brand/30"
					></span>
					<span class="hero-cta-arrow relative inline-flex">
						<Icon name="arrow-down" size={18} />
					</span>
				</span>
			</a>
		</div>
	</div>
</section>

<style>
	.hero-section {
		--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
		--ease-editorial: cubic-bezier(0.19, 1, 0.22, 1);
	}

	/* ---------- Initial masked states -> data-revealed ---------- */
	.hero-section [data-hero-line] {
		transform: scaleX(0);
		transform-origin: left center;
		transition: transform 1.1s var(--ease-out) var(--line-delay, 0ms);
	}
	.hero-section [data-hero-line][data-origin='right'] {
		transform-origin: right center;
	}
	.hero-section[data-revealed='true'] [data-hero-line] {
		transform: scaleX(1);
	}

	.hero-section [data-hero-mask-inner] {
		transform: translate3d(0, 108%, 0);
		opacity: 0.001;
		transition:
			transform 1.2s var(--ease-editorial) var(--mask-delay, 0ms),
			opacity 0.6s ease-out var(--mask-delay, 0ms);
	}
	.hero-section[data-revealed='true'] [data-hero-mask-inner] {
		transform: translate3d(0, 0, 0);
		opacity: 1;
	}

	.hero-section [data-hero-reveal] {
		opacity: 0;
		transform: translate3d(0, 16px, 0);
		transition:
			transform 0.95s var(--ease-out) var(--reveal-delay, 0ms),
			opacity 0.9s ease-out var(--reveal-delay, 0ms);
	}
	.hero-section[data-revealed='true'] [data-hero-reveal] {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	/* ---------- Floral ornaments: stems draw in ---------- */
	.hero-section :global([data-orn-path]) {
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		transition: stroke-dashoffset 1.8s var(--ease-out) var(--orn-delay, 900ms);
	}
	.hero-section[data-revealed='true'] :global([data-orn-path]) {
		stroke-dashoffset: 0;
	}

	/* ---------- CTA ---------- */
	.hero-cta-ring {
		transition:
			inset 0.6s var(--ease-out),
			border-color 0.6s ease;
	}
	.hero-cta:active .hero-cta-ring,
	.hero-cta:focus-visible .hero-cta-ring {
		inset: -0.5rem;
		border-color: color-mix(in srgb, var(--ink-brand) 55%, transparent);
	}
	.hero-cta:focus-visible {
		outline: 1px solid var(--ink-brand);
		outline-offset: 10px;
	}

	/* Arrow: exits below, re-enters from above */
	@keyframes cta-arrow-loop {
		0% {
			transform: translateY(0);
		}
		45% {
			transform: translateY(150%);
		}
		46% {
			transform: translateY(-150%);
		}
		100% {
			transform: translateY(0);
		}
	}
	.hero-cta:active .hero-cta-arrow,
	.hero-cta:focus-visible .hero-cta-arrow {
		animation: cta-arrow-loop 0.7s var(--ease-out) 1;
	}
	@media (hover: hover) and (pointer: fine) {
		.hero-section .hero-cta:hover .hero-cta-ring {
			inset: -0.5rem;
			border-color: color-mix(in srgb, var(--ink-brand) 55%, transparent);
		}
		.hero-section .hero-cta:hover .hero-cta-arrow {
			animation: cta-arrow-loop 0.7s var(--ease-out) 1;
		}
	}

	/* ---------- Scroll-driven parallax (desktop, compositor only) ---------- */
	@supports (animation-timeline: view()) {
		@media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
			.hero-section {
				view-timeline-name: --hero-stage;
				view-timeline-axis: block;
			}
			.hero-section .hero-names-parallax {
				animation: hero-names-scroll linear both;
				animation-timeline: --hero-stage;
				animation-range: exit 0% exit 100%;
			}
		}
	}
	@keyframes hero-names-scroll {
		from {
			translate: 0 0;
		}
		to {
			translate: 0 24px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.hero-section [data-hero-line],
		.hero-section [data-hero-mask-inner],
		.hero-section [data-hero-reveal],
		.hero-section .hero-cta-arrow,
		.hero-section .hero-names-parallax {
			opacity: 1 !important;
			transform: none !important;
			translate: none !important;
			transition: none !important;
			animation: none !important;
		}
		.hero-section :global([data-orn-path]) {
			stroke-dashoffset: 0 !important;
			transition: none !important;
		}
	}
</style>
