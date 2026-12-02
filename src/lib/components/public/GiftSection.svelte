<script lang="ts">
	/**
	 * #gift — Digital envelope
	 * Pure CSS choreography (one-time IntersectionObserver reveal),
	 * CSS-only expand/collapse, compositor-only watermark parallax.
	 */
	import { GIFT } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import BotanicalArt from '#lib/components/icons/BotanicalArt.svelte';
	import { toast } from '#lib/stores/toast.svelte.ts';
	import { observeSectionLit } from '#lib/stores/performance.svelte.ts';

	let isExpanded = $state(false);
	let isCopied = $state(false);
	let isLit = $state(false);
	let hasRevealed = $state(false);
	let copyTimeout: ReturnType<typeof setTimeout> | undefined;

	let sectionEl = $state<HTMLElement | null>(null);

	const formattedAccountNumber = GIFT.accountNumber.replace(/(\d{4})(?=\d)/g, '$1 ');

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

	// Clear pending timer on teardown
	$effect(() => {
		return () => {
			if (copyTimeout) clearTimeout(copyTimeout);
		};
	});

	async function copyAccountNumber() {
		try {
			await navigator.clipboard.writeText(GIFT.accountNumber);
			isCopied = true;
			toast.success(`Nomor rekening ${GIFT.bank} (${GIFT.accountNumber}) berhasil disalin.`);
			if (copyTimeout) clearTimeout(copyTimeout);
			copyTimeout = setTimeout(() => {
				isCopied = false;
			}, 2600);
		} catch {
			toast.error('Gagal menyalin otomatis. Silakan salin nomor rekening secara manual.');
		}
	}
</script>

<section
	bind:this={sectionEl}
	id="gift"
	aria-labelledby="gift-heading"
	data-revealed={hasRevealed ? 'true' : 'false'}
	class="gift-section relative z-10 w-full overflow-clip px-6 py-24 sm:px-10 sm:py-32 lg:px-14"
>
	<!-- Watermark numeral, lit by the ribbon -->
	<div
		aria-hidden="true"
		class="gift-watermark arch-watermark-numeral pointer-events-none absolute top-10 right-4 z-0 font-display text-[6rem] leading-none font-normal select-none sm:text-[12rem] lg:right-12 lg:text-[16rem] {isLit
			? 'is-lit'
			: ''}"
	>
		05
	</div>

	<div class="relative z-10 mx-auto max-w-3xl">
		<!-- Header -->
		<header class="flex flex-col items-center text-center">
			<p
				data-rv
				style="--d: 0ms;"
				class="font-display text-[0.8125rem] font-semibold tracking-[0.2em] text-ink-brand uppercase sm:text-sm sm:tracking-[0.32em]"
			>
				Tanda Kasih
			</p>

			<h2
				id="gift-heading"
				class="mt-6 font-editorial text-[clamp(2.5rem,9vw,4.5rem)] leading-[1.02] font-normal text-ink-primary italic"
			>
				<span class="block overflow-hidden px-2 pb-2">
					<span data-rv-mask style="--d: 120ms;" class="block">Hadiah pernikahan</span>
				</span>
			</h2>

			<span
				data-rv-line
				style="--d: 360ms;"
				class="mt-8 block h-px w-24 bg-accent-cinnamon/70 sm:w-40"
				aria-hidden="true"
			></span>
		</header>

		<!-- Quote + intro -->
		<div class="mt-16 flex flex-col items-center text-center sm:mt-20">
			<div data-rv style="--d: 420ms;" class="text-accent-cinnamon/60" aria-hidden="true">
				<BotanicalArt variant="rose-boutonniere" size={64} />
			</div>

			<blockquote
				data-rv
				style="--d: 520ms;"
				class="mt-8 max-w-xl font-editorial text-[1.5rem] leading-relaxed font-semibold text-ink-primary italic sm:text-3xl"
			>
				&ldquo;Kehadiran dan doa restu Anda merupakan karunia terindah bagi pernikahan kami.&rdquo;
			</blockquote>

			<p
				data-rv
				style="--d: 640ms;"
				class="mt-6 max-w-lg font-sans text-base leading-relaxed text-ink-secondary sm:text-lg"
			>
				{GIFT.intro}
			</p>

			<div data-rv style="--d: 740ms;" class="mt-10">
				<button
					type="button"
					onclick={() => (isExpanded = !isExpanded)}
					aria-expanded={isExpanded}
					aria-controls="gift-passbook-panel"
					data-testid="toggle-gift-btn"
					class="gift-cta group relative inline-flex min-h-14 items-center justify-center gap-3 rounded-full border-[1.5px] border-ink-brand bg-surface px-7 py-3 font-sans text-base font-semibold tracking-[0.02em] text-ink-brand transition-colors duration-500 after:pointer-events-none after:absolute after:-inset-1 after:rounded-full after:border after:border-ink-brand/25 hover:bg-ink-brand hover:text-surface focus-visible:bg-ink-brand focus-visible:text-surface active:bg-ink-brand active:text-surface"
				>
					<Icon name="bank" size={18} />
					<span>{isExpanded ? 'Sembunyikan Rekening' : 'Lihat Rekening'}</span>
					<Icon name={isExpanded ? 'arrow-up' : 'arrow-down'} size={18} />
				</button>
			</div>
		</div>

		<!-- Passbook: CSS-only expand (always in DOM, hidden when collapsed) -->
		<div class="gift-expand" data-open={isExpanded ? 'true' : 'false'}>
			<div class="gift-expand-inner">
				<div
					id="gift-passbook-panel"
					data-testid="gift-passbook-panel"
					class="mx-auto mt-14 flex flex-col items-center text-center"
				>
					<span class="block h-px w-full bg-ink-brand/30" aria-hidden="true"></span>

					<div class="w-full py-12 sm:py-14">
						<p
							class="font-display text-[0.8125rem] font-semibold tracking-[0.18em] text-ink-brand uppercase sm:text-sm sm:tracking-[0.28em]"
						>
							Bank {GIFT.bank}
						</p>

						<p
							data-testid="bca-account-number"
							class="mt-6 font-mono-tabular text-[clamp(1.75rem,7.5vw,2.75rem)] leading-none font-medium tracking-[0.06em] text-ink-primary"
						>
							{formattedAccountNumber}
						</p>

						<p class="mt-5 font-sans text-base text-ink-secondary sm:text-lg">
							a.n. <span class="font-semibold text-ink-primary">{GIFT.accountHolder}</span>
						</p>

						<button
							type="button"
							onclick={copyAccountNumber}
							data-testid="copy-account-btn"
							class="gift-cta group relative mt-9 inline-flex min-h-14 min-w-44 items-center justify-center gap-3 rounded-full border-[1.5px] border-ink-brand px-7 py-3 font-sans text-base font-semibold tracking-[0.02em] transition-colors duration-500 after:pointer-events-none after:absolute after:rounded-full after:border after:border-ink-brand/25 hover:bg-ink-brand hover:text-surface focus-visible:bg-ink-brand focus-visible:text-surface active:bg-ink-brand active:text-surface {isCopied
								? 'bg-ink-brand text-surface'
								: 'bg-surface text-ink-brand'}"
						>
							<span class="inline-flex items-center gap-3" aria-live="polite">
								{#if isCopied}
									<Icon name="check" size={18} />
									<span>Tersalin</span>
								{:else}
									<Icon name="copy" size={18} />
									<span>Salin Nomor</span>
								{/if}
							</span>
						</button>
					</div>

					<span class="block h-px w-full bg-ink-brand/30" aria-hidden="true"></span>
				</div>
			</div>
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
	.gift-section {
		--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
		--ease-editorial: cubic-bezier(0.19, 1, 0.22, 1);
	}

	/* ---------- Initial states -> data-revealed ---------- */
	.gift-section [data-rv] {
		opacity: 0;
		transform: translate3d(0, 18px, 0);
		transition:
			transform 1s var(--ease-out) var(--d, 0ms),
			opacity 0.9s ease-out var(--d, 0ms);
	}
	.gift-section[data-revealed='true'] [data-rv] {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.gift-section [data-rv-mask] {
		opacity: 0.001;
		transform: translate3d(0, 108%, 0);
		transition:
			transform 1.2s var(--ease-editorial) var(--d, 0ms),
			opacity 0.6s ease-out var(--d, 0ms);
	}
	.gift-section[data-revealed='true'] [data-rv-mask] {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.gift-section [data-rv-line] {
		transform: scaleX(0);
		transform-origin: center;
		transition: transform 1.2s var(--ease-out) var(--d, 0ms);
	}
	.gift-section[data-revealed='true'] [data-rv-line] {
		transform: scaleX(1);
	}

	/* ---------- Expand / collapse (CSS only) ---------- */
	.gift-expand {
		display: grid;
		grid-template-rows: 0fr;
		visibility: hidden; /* removes collapsed content from tab order and a11y tree */
		opacity: 0;
		transition:
			grid-template-rows 0.7s var(--ease-out),
			opacity 0.5s ease-out,
			visibility 0s linear 0.7s;
	}
	.gift-expand[data-open='true'] {
		grid-template-rows: 1fr;
		visibility: visible;
		opacity: 1;
		transition:
			grid-template-rows 0.7s var(--ease-out),
			opacity 0.6s ease-out 0.12s,
			visibility 0s;
	}
	.gift-expand-inner {
		min-height: 0;
		overflow: hidden;
	}

	.gift-cta:focus-visible {
		outline: 1px solid var(--ink-brand);
		outline-offset: 7.5px;
	}

	/* ---------- Watermark parallax (desktop, compositor only) ---------- */
	@supports (animation-timeline: view()) {
		@media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
			.gift-section {
				view-timeline-name: --gift-stage;
				view-timeline-axis: block;
			}
			.gift-section .gift-watermark {
				animation: gift-watermark-scroll linear both;
				animation-timeline: --gift-stage;
				animation-range: cover 0% cover 100%;
			}
		}
	}
	@keyframes gift-watermark-scroll {
		from {
			translate: 0 8%;
		}
		to {
			translate: 0 -22%;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.gift-section [data-rv],
		.gift-section [data-rv-mask],
		.gift-section [data-rv-line],
		.gift-section .gift-watermark {
			opacity: 1 !important;
			transform: none !important;
			translate: none !important;
			transition: none !important;
			animation: none !important;
		}
		.gift-section .gift-expand,
		.gift-section .gift-expand[data-open='true'] {
			transition: none !important;
		}
	}
</style>
