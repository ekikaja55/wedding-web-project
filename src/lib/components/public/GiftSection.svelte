<script lang="ts">
	/**
	 * #gift — Collapsible Wedding Gift Passbook
	 * Features scroll-activated "05" numeral illumination, split-mask heading reveal,
	 * self-drawing structural hairline, and choreographed passbook unfold for BCA 0403533359.
	 */
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import { GIFT } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import BotanicalArt from '#lib/components/icons/BotanicalArt.svelte';
	import { toast } from '#lib/stores/toast.svelte.ts';
	import {
		liteMode,
		observeSectionLit,
		prefersReducedMotion
	} from '#lib/stores/performance.svelte.ts';

	let isExpanded = $state(false);
	let isCopied = $state(false);
	let isLit = $state(false);
	let copyTimeout: ReturnType<typeof setTimeout> | undefined;

	let sectionEl = $state<HTMLElement | null>(null);
	let watermarkEl = $state<HTMLElement | null>(null);
	let headingMaskEl = $state<HTMLElement | null>(null);
	let headerLineEl = $state<HTMLElement | null>(null);
	let cardEl = $state<HTMLElement | null>(null);
	let passbookEl = $state<HTMLElement | null>(null);

	$effect(() => {
		if (typeof window === 'undefined' || !sectionEl || !cardEl) return;
		if (liteMode.active || prefersReducedMotion()) {
			return observeSectionLit(sectionEl, (lit) => {
				isLit = lit;
			});
		}

		gsap.registerPlugin(ScrollTrigger);

		const ctx = gsap.context(() => {
			// 1. Scroll-Ribbon Reached Section -> Soft Tint "05" Numeral & Pill
			ScrollTrigger.create({
				trigger: sectionEl,
				start: 'top 64%',
				end: 'bottom 30%',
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
						yPercent: -30,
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

			gsap.fromTo(
				cardEl,
				{ y: 36, opacity: 0, scale: 0.98 },
				{
					y: 0,
					opacity: 1,
					scale: 1,
					duration: 0.78,
					ease: 'power3.out',
					scrollTrigger: {
						trigger: cardEl,
						start: 'top 86%',
						toggleActions: 'play none none reverse'
					}
				}
			);
		}, sectionEl);

		return () => ctx.revert();
	});

	$effect(() => {
		if (typeof window === 'undefined') return;
		if (liteMode.active || prefersReducedMotion()) return;

		if (isExpanded && passbookEl) {
			gsap.fromTo(
				passbookEl,
				{ y: -14, opacity: 0, scale: 0.98 },
				{ y: 0, opacity: 1, scale: 1, duration: 0.42, ease: 'power3.out' }
			);
		}
		requestAnimationFrame(() => ScrollTrigger.refresh());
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
	class="relative z-10 w-full overflow-hidden border-b border-ink-brand/30 px-4 py-16 sm:px-8 sm:py-24 lg:px-14"
>
	<!-- Scroll-Ribbon Activated Soft Watermark Numeral (05) -->
	<div
		bind:this={watermarkEl}
		aria-hidden="true"
		class="arch-watermark-numeral pointer-events-none absolute top-12 right-4 z-0 font-display-title text-[5.5rem] leading-none font-normal select-none sm:text-[12rem] lg:right-12 lg:text-[16.5rem] {isLit
			? 'is-lit'
			: ''}"
	>
		05
	</div>

	<div class="relative z-10 mx-auto max-w-6xl">
		<!-- Section Header Bar with Split-Mask Reveal & Self-Drawing Hairline -->
		<div class="flex flex-col justify-between gap-3 pb-5 sm:flex-row sm:items-end">
			<div>
				<span class="arch-section-pill font-mono-tabular text-xs font-bold tracking-[0.22em] text-ink-brand uppercase sm:text-[13px] {isLit ? 'is-lit' : ''}">
					<span>05 / WEDDING GIFT</span>
				</span>
				<h2
					id="gift-heading"
					class="mt-3 overflow-hidden font-display-title text-3xl font-semibold text-ink-primary sm:text-4xl lg:text-[2.65rem]"
				>
					<span bind:this={headingMaskEl} class="block">
						Hadiah Pernikahan
					</span>
				</h2>
			</div>
			<p class="font-editorial-italic text-xl font-medium text-ink-secondary sm:text-2xl">
				Doa restu Anda merupakan karunia terindah bagi kami
			</p>
		</div>
		<div bind:this={headerLineEl} class="h-px w-full bg-ink-brand/35" aria-hidden="true"></div>

		<!-- Asymmetric Editorial Gift Container (Typography-Driven without Gift Box Icon) -->
		<div class="mx-auto mt-10 max-w-3xl">
			<div
				bind:this={cardEl}
				class="arch-card arch-card-offset relative overflow-hidden border-ink-brand/35 p-6 sm:p-10"
			>
				<div class="pointer-events-none absolute -top-4 -right-4 text-accent-cinnamon/20">
					<BotanicalArt variant="rose-boutonniere" size={140} />
				</div>

				<div class="relative z-10 flex flex-col items-center text-center">
					<div class="flex items-center gap-3">
						<span class="h-px w-10 bg-ink-brand/45 sm:w-14" aria-hidden="true"></span>
						<span class="font-mono-tabular text-xs font-bold tracking-[0.24em] text-ink-brand uppercase sm:text-[13px]">
							DIGITAL ENVELOPE
						</span>
						<span class="h-px w-10 bg-ink-brand/45 sm:w-14" aria-hidden="true"></span>
					</div>

					<p class="mt-4 max-w-xl font-editorial-italic text-2xl leading-snug font-semibold text-ink-primary sm:text-3xl">
						&ldquo;Kehadiran dan doa restu Anda merupakan karunia terindah bagi pernikahan kami.&rdquo;
					</p>

					<div class="my-4 h-0.5 w-16 bg-accent-cinnamon" aria-hidden="true"></div>

					<p class="max-w-xl text-base leading-relaxed font-medium text-ink-secondary sm:text-lg">
						{GIFT.intro}
					</p>

					<button
						type="button"
						onclick={() => (isExpanded = !isExpanded)}
						aria-expanded={isExpanded}
						aria-controls="gift-passbook-panel"
						data-testid="toggle-gift-btn"
						class="mt-6 inline-flex min-h-12 items-center justify-center gap-2.5 border border-ink-brand bg-surface px-6 py-3.5 text-sm font-semibold tracking-[0.16em] text-ink-brand uppercase transition-colors hover:bg-ink-brand hover:text-surface"
					>
						<Icon name="bank" size={18} />
						<span>{isExpanded ? 'Sembunyikan Rekening' : 'Lihat Rekening'}</span>
						<Icon name={isExpanded ? 'arrow-up' : 'arrow-down'} size={16} />
					</button>

					{#if isExpanded}
						<div
							bind:this={passbookEl}
							id="gift-passbook-panel"
							data-testid="gift-passbook-panel"
							class="mt-7 w-full border border-ink-brand/45 bg-subtle/65 p-6 text-left sm:p-8"
						>
							<div class="flex flex-wrap items-center justify-between gap-2 border-b border-ink-brand/25 pb-4">
								<div class="flex items-center gap-2.5">
									<Icon name="bank" size={20} class="text-ink-brand" />
									<span class="font-display-title text-xl font-semibold tracking-wider text-ink-primary">
										BANK {GIFT.bank}
									</span>
								</div>
								<span class="border border-ink-brand/35 bg-surface px-3 py-1 font-mono-tabular text-xs font-semibold tracking-[0.18em] text-ink-primary uppercase">
									TRANSFER REKENING
								</span>
							</div>

							<div class="my-5 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
								<div>
									<p class="font-mono-tabular text-xs font-semibold tracking-[0.2em] text-ink-brand uppercase">
										Nomor Rekening
									</p>
									<p
										data-testid="bca-account-number"
										class="mt-1 font-mono-tabular text-3xl font-semibold tracking-wider text-ink-primary sm:text-4xl"
									>
										{GIFT.accountNumber}
									</p>
									<p class="mt-2 text-base font-medium text-ink-secondary">
										a.n. <strong class="font-semibold text-ink-primary">{GIFT.accountHolder}</strong>
									</p>
								</div>

								<button
									type="button"
									onclick={copyAccountNumber}
									data-testid="copy-account-btn"
									class="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 bg-ink-brand px-6 py-3 text-xs font-semibold tracking-[0.16em] text-surface uppercase transition-colors hover:bg-ink-primary"
								>
									{#if isCopied}
										<Icon name="check" size={18} />
										<span>Tersalin</span>
									{:else}
										<Icon name="copy" size={18} />
										<span>Salin No. Rek</span>
									{/if}
								</button>
							</div>
						</div>
					{/if}
				</div>
			</div>
		</div>
	</div>
</section>
