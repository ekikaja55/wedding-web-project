<script lang="ts">
	/**
	 * #wishes — Nuptial Blessing Prayer & Anti-Lag Guestbook
	 * Features scroll-activated "04" numeral illumination, split-mask heading reveal,
	 * self-drawing structural hairline, 2D wave stagger on wish cards, and Upstash Redis rate-limit timer.
	 */
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/ScrollTrigger';
	import { GUESTBOOK, NUPTIAL_PRAYER, type CommentItem } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import BotanicalArt from '#lib/components/icons/BotanicalArt.svelte';
	import AddWishModal from '#lib/components/public/AddWishModal.svelte';
	import { toast } from '#lib/stores/toast.svelte.ts';
	import {
		liteMode,
		observeSectionLit,
		prefersReducedMotion
	} from '#lib/stores/performance.svelte.ts';

	interface Props {
		guestName: string | null;
		initialComments: CommentItem[];
		initialTotal: number;
		initialError: boolean;
		initialRateLimitSeconds: number;
	}

	let {
		guestName,
		initialComments,
		initialTotal,
		initialError,
		initialRateLimitSeconds
	}: Props = $props();

	let comments = $state<CommentItem[]>([]);
	let totalCount = $state(0);
	let loadError = $state(false);
	let isLoadingMore = $state(false);
	let isModalOpen = $state(false);
	let rateLimitSeconds = $state(0);
	let didHydrateInitial = $state(false);
	let isLit = $state(false);

	let sectionEl = $state<HTMLElement | null>(null);
	let watermarkEl = $state<HTMLElement | null>(null);
	let headingMaskEl = $state<HTMLElement | null>(null);
	let headerLineEl = $state<HTMLElement | null>(null);
	let prayerCardEl = $state<HTMLElement | null>(null);
	let gridEl = $state<HTMLElement | null>(null);

	$effect(() => {
		if (!didHydrateInitial) {
			comments = initialComments;
			totalCount = initialTotal;
			loadError = initialError;
			rateLimitSeconds = initialRateLimitSeconds;
			didHydrateInitial = true;
		}
	});

	// Live 1-second countdown ticker whenever IP is rate-limited
	$effect(() => {
		if (rateLimitSeconds <= 0) return;
		const timer = setInterval(() => {
			rateLimitSeconds = Math.max(0, rateLimitSeconds - 1);
		}, 1000);
		return () => clearInterval(timer);
	});

	// GSAP ScrollTrigger Choreography for Nuptial Blessing Prayer, "04" Illumination & Guestbook Cards
	$effect(() => {
		if (typeof window === 'undefined' || !sectionEl) return;
		if (liteMode.active || prefersReducedMotion()) {
			return observeSectionLit(sectionEl, (lit) => {
				isLit = lit;
			});
		}

		gsap.registerPlugin(ScrollTrigger);

		const ctx = gsap.context(() => {
			// 1. Scroll-Ribbon Reached Section -> Soft Tint "04" Numeral & Pill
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

			if (prayerCardEl) {
				gsap.fromTo(
					prayerCardEl,
					{ y: 36, opacity: 0, scale: 0.98 },
					{
						y: 0,
						opacity: 1,
						scale: 1,
						duration: 0.8,
						ease: 'power3.out',
						scrollTrigger: {
							trigger: prayerCardEl,
							start: 'top 86%',
							toggleActions: 'play none none reverse'
						}
					}
				);
			}

			if (gridEl) {
				const cards = gridEl.querySelectorAll('[data-wish-card]');
				if (cards.length > 0) {
					gsap.fromTo(
						cards,
						{ y: 28, opacity: 0, scale: 0.96 },
						{
							y: 0,
							opacity: 1,
							scale: 1,
							duration: 0.55,
							stagger: 0.06,
							ease: 'power3.out',
							scrollTrigger: {
								trigger: gridEl,
								start: 'top 86%',
								toggleActions: 'play none none none'
							}
						}
					);
				}
			}
		}, sectionEl);

		return () => ctx.revert();
	});

	const hasMore = $derived(comments.length < totalCount);

	function formatRelativeDate(iso: string): string {
		try {
			const date = new Date(iso);
			return new Intl.DateTimeFormat('id-ID', {
				day: '2-digit',
				month: 'short',
				year: 'numeric'
			}).format(date);
		} catch {
			return '';
		}
	}

	function handleCommentCreated(newItem: CommentItem) {
		if (newItem.message.trim().length > 0) {
			comments = [newItem, ...comments];
			totalCount += 1;
		}
		loadError = false;
	}

	async function loadMoreComments() {
		if (isLoadingMore) return;
		isLoadingMore = true;
		loadError = false;

		try {
			const response = await fetch(
				`/api/comments?offset=${comments.length}&limit=${GUESTBOOK.pageSize}`
			);
			const payload = (await response.json()) as {
				items?: CommentItem[];
				total?: number;
				error?: string;
			};

			if (!response.ok || !payload.items) {
				loadError = true;
				toast.error(payload.error ?? 'Gagal memuat ucapan tambahan.');
				return;
			}

			const incoming = payload.items.filter(
				(item) => !comments.some((existing) => existing.id === item.id)
			);
			comments = [...comments, ...incoming];
			if (typeof payload.total === 'number') {
				totalCount = payload.total;
			}
			if (!liteMode.active && !prefersReducedMotion()) {
				requestAnimationFrame(() => ScrollTrigger.refresh());
			}
		} catch {
			loadError = true;
			toast.error('Gangguan jaringan saat memuat ucapan.');
		} finally {
			isLoadingMore = false;
		}
	}
</script>

<section
	bind:this={sectionEl}
	id="wishes"
	aria-labelledby="wishes-heading"
	class="relative z-10 w-full overflow-hidden border-b border-ink-brand/30 px-4 py-16 sm:px-8 sm:py-24 lg:px-14"
>
	<!-- Scroll-Ribbon Activated Soft Watermark Numeral (04) -->
	<div
		bind:this={watermarkEl}
		aria-hidden="true"
		class="arch-watermark-numeral pointer-events-none absolute top-12 right-4 z-0 font-display-title text-[5.5rem] leading-none font-normal select-none sm:text-[12rem] lg:right-12 lg:text-[16.5rem] {isLit
			? 'is-lit'
			: ''}"
	>
		04
	</div>

	<div class="relative z-10 mx-auto max-w-6xl">
		<!-- Section Header Bar with Split-Mask Reveal & Self-Drawing Hairline -->
		<div class="flex flex-col justify-between gap-3 pb-5 sm:flex-row sm:items-end">
			<div>
				<span class="arch-section-pill font-mono-tabular text-xs font-bold tracking-[0.22em] text-ink-brand uppercase sm:text-[13px] {isLit ? 'is-lit' : ''}">
					<span>04 / BLESSINGS &amp; GUESTBOOK</span>
				</span>
				<h2
					id="wishes-heading"
					class="mt-3 overflow-hidden font-display-title text-3xl font-semibold text-ink-primary sm:text-4xl lg:text-[2.65rem]"
				>
					<span bind:this={headingMaskEl} class="block">
						Konfirmasi Kehadiran &amp; Ucapan
					</span>
				</h2>
			</div>
			<p class="font-editorial-italic text-xl font-medium text-ink-secondary sm:text-2xl">
				Untaian doa restu dan konfirmasi kehadiran Anda
			</p>
		</div>
		<div bind:this={headerLineEl} class="h-px w-full bg-ink-brand/35" aria-hidden="true"></div>

		<!-- Nuptial Blessing Prayer Card (--bg-sage #A2A182 surface with --ink-primary #241610 text = 6.65:1 AA contrast) -->
		<div
			bind:this={prayerCardEl}
			class="relative mt-10 overflow-hidden border border-ink-primary/35 bg-sage p-6 text-ink-primary sm:p-10"
		>
			<div class="pointer-events-none absolute -top-4 -left-4 text-ink-primary/10">
				<BotanicalArt variant="floral-stem" size={168} flip={true} />
			</div>

			<div class="relative z-10 mx-auto max-w-3xl text-center">
				<span class="inline-block border border-ink-primary/45 bg-surface px-3.5 py-1.5 font-mono-tabular text-xs font-semibold tracking-[0.2em] text-ink-primary uppercase sm:text-[13px]">
					DOA UNTUK PENGANTIN
				</span>

				<p
					lang="ar"
					dir="rtl"
					class="font-arabic-sacred mt-6 text-[1.75rem] font-bold text-ink-primary sm:text-3xl lg:text-4xl"
				>
					{NUPTIAL_PRAYER.arabic}
				</p>

				<p class="mt-4 font-editorial-italic text-xl font-semibold text-ink-primary sm:text-2xl">
					&ldquo;{NUPTIAL_PRAYER.transliteration}&rdquo;
				</p>

				<div class="mx-auto my-4 h-0.5 w-16 bg-ink-primary/40" aria-hidden="true"></div>

				<p class="text-base leading-relaxed font-medium text-ink-primary sm:text-[17px]">
					Artinya: &ldquo;{NUPTIAL_PRAYER.translation}&rdquo;
				</p>
			</div>
		</div>

		<!-- Unified Guestbook Action Toolbar Container -->
		<div class="arch-card arch-card-offset mt-12 flex flex-col justify-between gap-5 border-ink-brand/40 bg-surface p-5 sm:flex-row sm:items-center sm:gap-6 sm:px-7 sm:py-6">
			<div class="border-l-2 border-ink-brand pl-4">
				<div class="flex flex-wrap items-baseline gap-2.5">
					<span class="font-display-title text-lg leading-none font-bold text-ink-brand sm:text-xl">
						{totalCount}
					</span>
					<span class="font-mono-tabular text-[11px] font-bold tracking-[0.2em] text-ink-brand uppercase sm:text-xs">
						Ucapan Tersimpan
					</span>
					<span class="hidden h-px w-8 self-center bg-ink-brand/40 sm:inline-block" aria-hidden="true"></span>
				</div>
				<p class="mt-1 font-editorial-italic text-xl leading-snug font-semibold text-ink-primary sm:text-2xl">
					Bagikan kebahagiaan dan doa terbaik Anda
				</p>
			</div>

			<button
				type="button"
				onclick={() => (isModalOpen = true)}
				data-testid="open-wish-modal-btn"
				class="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2.5 bg-ink-brand px-6 py-3.5 text-sm font-semibold tracking-[0.16em] text-surface uppercase transition-colors hover:bg-ink-primary sm:w-auto"
			>
				<Icon name="comment-plus" size={19} />
				<span>Konfirmasi Kehadiran &amp; Ucapan</span>
			</button>
		</div>

		<!-- Guestbook States & Grid (R-27: Error, Empty, Loaded, Loading More) -->
		{#if loadError && comments.length === 0}
			<div
				role="alert"
				class="mt-8 flex flex-col items-center justify-center border border-status-error bg-surface p-8 text-center"
			>
				<p class="font-display-title text-xl font-semibold text-status-error">
					Gagal Memuat Daftar Ucapan
				</p>
				<p class="mt-1.5 max-w-md text-sm leading-relaxed text-ink-secondary">
					Terjadi kendala saat mengambil data ucapan. Silakan muat ulang atau coba beberapa saat lagi.
				</p>
				<button
					type="button"
					onclick={loadMoreComments}
					disabled={isLoadingMore}
					class="mt-4 inline-flex min-h-11 items-center gap-2 border border-ink-brand bg-surface px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-ink-brand uppercase transition-colors hover:bg-ink-brand hover:text-surface"
				>
					<span>{isLoadingMore ? 'Memuat...' : 'Coba Lagi'}</span>
				</button>
			</div>
		{:else if comments.length === 0}
			<div
				data-testid="wishes-empty-state"
				class="arch-card mt-8 flex flex-col items-center justify-center border-ink-brand/35 p-10 text-center sm:p-14"
			>
				<span class="flex h-12 w-12 items-center justify-center border border-ink-brand/35 bg-subtle/60 text-ink-brand">
					<Icon name="comment-plus" size={22} />
				</span>
				<h3 class="mt-4 font-display-title text-2xl font-semibold text-ink-primary">
					Belum Ada Ucapan
				</h3>
				<p class="mt-2 max-w-md text-base leading-relaxed text-ink-secondary">
					Jadilah tamu pertama yang menuliskan doa dan ucapan selamat untuk Alkindi dan Jilan.
				</p>
				<button
					type="button"
					onclick={() => (isModalOpen = true)}
					class="mt-6 inline-flex min-h-12 items-center gap-2 border border-ink-brand bg-surface px-6 py-3 text-xs font-semibold tracking-[0.16em] text-ink-brand uppercase transition-colors hover:bg-ink-brand hover:text-surface"
				>
					<Icon name="comment-plus" size={17} />
					<span>Konfirmasi Kehadiran &amp; Ucapan</span>
				</button>
			</div>
		{:else}
			<div
				bind:this={gridEl}
				data-testid="wishes-list"
				class="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
			>
				{#each comments as item (item.id)}
					<article
						data-wish-card
						class="arch-card comment-card-contain flex flex-col justify-between border-ink-brand/35 p-6 transition-colors hover:border-ink-brand"
					>
						<div>
							<div class="flex items-start justify-between gap-3 border-b border-ink-brand/20 pb-3.5">
								<h3 class="font-display-title text-lg font-semibold wrap-break-word text-ink-primary">
									{item.senderName}
								</h3>
								<time
									datetime={item.createdAt}
									class="shrink-0 font-mono-tabular text-xs font-medium text-ink-secondary"
								>
									{formatRelativeDate(item.createdAt)}
								</time>
							</div>
							<p class="mt-4 text-base leading-relaxed whitespace-pre-line wrap-break-word text-ink-primary">
								{item.message}
							</p>
						</div>

						<div class="mt-5 flex items-center justify-between pt-2 text-xs font-semibold text-ink-sage">
							<span
								class="inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono-tabular text-[10px] tracking-[0.16em] uppercase {item.attendance ===
								'tidak_hadir'
									? 'border-ink-brand/35 bg-subtle/60 text-ink-secondary'
									: 'border-status-success/45 bg-status-success/10 text-status-success'}"
							>
								<span>{item.attendance === 'tidak_hadir' ? 'Berhalangan Hadir' : 'Hadir'}</span>
							</span>
							<span class="h-1.5 w-1.5 bg-accent-cinnamon" aria-hidden="true"></span>
						</div>
					</article>
				{/each}
			</div>

			{#if hasMore}
				<div class="mt-10 flex justify-center">
					<button
						type="button"
						onclick={loadMoreComments}
						disabled={isLoadingMore}
						data-testid="load-more-wishes-btn"
						class="inline-flex min-h-12 items-center gap-2.5 border border-ink-brand bg-surface px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-ink-brand uppercase transition-colors hover:bg-ink-brand hover:text-surface disabled:opacity-60"
					>
						<span>
							{isLoadingMore
								? 'Memuat Ucapan...'
								: `Muat Ucapan Lainnya (${comments.length}/${totalCount})`}
						</span>
						<Icon name="arrow-down" size={16} />
					</button>
				</div>
			{/if}
		{/if}
	</div>

	<AddWishModal
		open={isModalOpen}
		initialGuestName={guestName}
		rateLimitRemainingSeconds={rateLimitSeconds}
		onClose={() => {
			isModalOpen = false;
		}}
		onCreated={handleCommentCreated}
		onRateLimitLock={(secs: number) => {
			rateLimitSeconds = secs;
		}}
	/>
</section>
