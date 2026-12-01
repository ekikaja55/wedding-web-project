<script lang="ts">
	/**
	 * #wishes — Nuptial prayer & guestbook
	 * Pure CSS choreography (one-time IntersectionObserver reveal),
	 * compositor-only watermark parallax. Guestbook logic unchanged.
	 * Wish entries use a soft solid surface for readability over the ribbon.
	 */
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
	let hasRevealed = $state(false);
	let reducedMotion = $state(false);

	let sectionEl = $state<HTMLElement | null>(null);

	const isLite = $derived(liteMode.active || reducedMotion);
	const hasMore = $derived(comments.length < totalCount);

	$effect(() => {
		if (!didHydrateInitial) {
			comments = initialComments;
			totalCount = initialTotal;
			loadError = initialError;
			rateLimitSeconds = initialRateLimitSeconds;
			didHydrateInitial = true;
		}
	});

	// Rate-limit ticker
	$effect(() => {
		if (rateLimitSeconds <= 0) return;
		const timer = setInterval(() => {
			rateLimitSeconds = Math.max(0, rateLimitSeconds - 1);
		}, 1000);
		return () => clearInterval(timer);
	});

	// Reveal once
	$effect(() => {
		if (typeof window === 'undefined' || !sectionEl) return;
		reducedMotion = prefersReducedMotion();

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

	function formatRelativeDate(iso: string): string {
		try {
			return new Intl.DateTimeFormat('id-ID', {
				day: '2-digit',
				month: 'short',
				year: 'numeric'
			}).format(new Date(iso));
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
	data-revealed={hasRevealed ? 'true' : 'false'}
	data-lite={isLite ? 'true' : 'false'}
	class="wishes-section relative z-10 w-full overflow-clip px-6 py-24 sm:px-10 sm:py-32 lg:px-14"
>
	<!-- Watermark numeral, lit by the ribbon -->
	<div
		aria-hidden="true"
		class="wishes-watermark arch-watermark-numeral pointer-events-none absolute top-10 left-4 z-0 font-display text-[6rem] leading-none font-normal select-none sm:text-[12rem] lg:left-12 lg:text-[16rem] {isLit
			? 'is-lit'
			: ''}"
	>
		04
	</div>

	<div class="relative z-10 mx-auto max-w-5xl">
		<!-- Header -->
		<header class="flex flex-col items-center text-center">
			<p
				data-rv
				style="--d: 0ms;"
				class="font-display text-[10px] tracking-[0.5em] text-ink-brand uppercase sm:text-[11px]"
			>
				Doa &amp; Restu
			</p>

			<h2
				id="wishes-heading"
				class="mt-6 font-editorial text-[clamp(2.5rem,9vw,4.5rem)] leading-[1.02] font-light text-ink-primary italic"
			>
				<span class="block overflow-hidden px-2 pb-2">
					<span data-rv-mask style="--d: 120ms;" class="block">Titipkan doa terbaik</span>
				</span>
			</h2>

			<span
				data-rv-line
				style="--d: 360ms;"
				class="mt-8 block h-px w-24 bg-accent-cinnamon/70 sm:w-40"
				aria-hidden="true"
			></span>
		</header>

		<!-- Nuptial prayer: no card, just type -->
		<figure class="mx-auto mt-16 flex max-w-3xl flex-col items-center text-center sm:mt-20">
			<div data-rv style="--d: 420ms;" class="text-accent-cinnamon/60" aria-hidden="true">
				<BotanicalArt variant="floral-stem" size={64} flip={true} />
			</div>

			<p
				data-rv
				style="--d: 500ms;"
				lang="ar"
				dir="rtl"
				class="font-arabic-sacred mt-8 text-[1.75rem] leading-[2.1] text-ink-primary sm:text-3xl lg:text-4xl"
			>
				{NUPTIAL_PRAYER.arabic}
			</p>

			<p
				data-rv
				style="--d: 600ms;"
				class="mt-6 font-editorial text-lg text-ink-brand italic sm:text-xl"
			>
				&ldquo;{NUPTIAL_PRAYER.transliteration}&rdquo;
			</p>

			<blockquote
				data-rv
				style="--d: 700ms;"
				class="mt-6 font-editorial text-xl leading-relaxed text-ink-secondary sm:text-2xl"
			>
				{NUPTIAL_PRAYER.translation}
			</blockquote>
		</figure>

		<!-- Invitation to write -->
		<div data-rv style="--d: 0ms;" class="mt-24 flex flex-col items-center text-center sm:mt-32">
			<span
				class="font-editorial text-[clamp(3.5rem,10vw,5.5rem)] leading-none font-light text-ink-primary tabular-nums"
			>
				{totalCount}
			</span>
			<p class="mt-3 font-display text-[10px] tracking-[0.4em] text-ink-brand uppercase sm:text-[11px]">
				Ucapan Tersimpan
			</p>
			<p class="mt-6 max-w-md font-editorial text-xl leading-relaxed text-ink-secondary italic sm:text-2xl">
				Bagikan kebahagiaan dan doa terbaik Anda untuk kami.
			</p>

			<button
				type="button"
				onclick={() => (isModalOpen = true)}
				data-testid="open-wish-modal-btn"
				class="wishes-cta mt-10 inline-flex min-h-12 items-center justify-center gap-3 border border-ink-brand px-8 py-3 font-display text-[11px] tracking-[0.4em] text-ink-brand uppercase transition-colors duration-500 hover:bg-ink-brand hover:text-surface focus-visible:bg-ink-brand focus-visible:text-surface"
			>
				<Icon name="comment-plus" size={14} />
				<span>Konfirmasi Kehadiran &amp; Ucapan</span>
			</button>
		</div>

		<!-- Guestbook -->
		<div class="mt-20 sm:mt-24">
			<span class="mx-auto block h-px w-full bg-ink-brand/25" aria-hidden="true"></span>

			{#if loadError && comments.length === 0}
				<div role="alert" class="flex flex-col items-center py-16 text-center">
					<p class="font-editorial text-2xl text-status-error italic">Gagal memuat daftar ucapan</p>
					<p class="mt-3 max-w-md font-editorial text-lg text-ink-secondary">
						Terjadi kendala saat mengambil data. Silakan coba beberapa saat lagi.
					</p>
					<button
						type="button"
						onclick={loadMoreComments}
						disabled={isLoadingMore}
						class="wishes-link mt-6 font-editorial text-lg text-ink-brand italic transition-colors hover:text-ink-primary disabled:opacity-60"
					>
						<span class="border-b border-ink-brand/40 pb-0.5">
							{isLoadingMore ? 'Memuat…' : 'Coba lagi'}
						</span>
					</button>
				</div>
			{:else if comments.length === 0}
				<div
					data-testid="wishes-empty-state"
					class="flex flex-col items-center py-20 text-center"
				>
					<p class="font-editorial text-3xl font-light text-ink-primary italic sm:text-4xl">
						Belum ada ucapan
					</p>
					<p class="mt-4 max-w-md font-editorial text-lg text-ink-secondary">
						Jadilah tamu pertama yang menuliskan doa dan ucapan selamat untuk kami.
					</p>
				</div>
			{:else}
				<ul
					data-testid="wishes-list"
					class="grid grid-cols-1 items-start gap-5 py-10 lg:grid-cols-2 lg:py-14"
				>
					{#each comments as item, i (item.id)}
						{@const attending = item.attendance !== 'tidak_hadir'}
						<li
							class="wish-entry border border-l-2 border-ink-brand/20 bg-surface/90 px-6 py-6 sm:px-7 {attending
								? 'border-l-status-success/50'
								: 'border-l-ink-secondary/40'}"
							style="--i: {i % 12};"
						>
							<p
								class="font-editorial text-lg leading-relaxed whitespace-pre-line wrap-break-word text-ink-primary sm:text-xl"
							>
								{item.message}
							</p>

							<div class="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
								<p class="font-display text-[10px] tracking-[0.28em] wrap-break-word text-ink-brand uppercase">
									{item.senderName}
								</p>
								<p class="font-editorial text-base text-ink-secondary italic">
									{attending ? 'Hadir' : 'Berhalangan hadir'}
									<span class="mx-1.5 text-accent-cinnamon" aria-hidden="true">·</span>
									<time datetime={item.createdAt}>{formatRelativeDate(item.createdAt)}</time>
								</p>
							</div>
						</li>
					{/each}
				</ul>

				{#if hasMore}
					<div class="flex justify-center pb-2">
						<button
							type="button"
							onclick={loadMoreComments}
							disabled={isLoadingMore}
							data-testid="load-more-wishes-btn"
							class="wishes-link group inline-flex min-h-11 items-center gap-2 font-editorial text-lg text-ink-brand italic transition-colors hover:text-ink-primary disabled:opacity-60"
						>
							<span class="border-b border-ink-brand/40 pb-0.5 group-hover:border-ink-primary">
								{isLoadingMore
									? 'Memuat ucapan…'
									: `Muat ucapan lainnya (${comments.length}/${totalCount})`}
							</span>
							<Icon name="arrow-down" size={14} />
						</button>
					</div>
				{/if}
			{/if}
		</div>
	</div>

	<!-- Closing hairline -->
	<span
		data-rv-line
		style="--d: 0ms;"
		class="absolute inset-x-6 bottom-0 block h-px bg-ink-brand/20 sm:inset-x-10 lg:inset-x-14"
		aria-hidden="true"
	></span>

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

<style>
	.wishes-section {
		--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
		--ease-editorial: cubic-bezier(0.19, 1, 0.22, 1);
	}

	/* ---------- Initial states -> data-revealed ---------- */
	.wishes-section [data-rv] {
		opacity: 0;
		transform: translate3d(0, 18px, 0);
		transition:
			transform 1s var(--ease-out) var(--d, 0ms),
			opacity 0.9s ease-out var(--d, 0ms);
	}
	.wishes-section[data-revealed='true'] [data-rv] {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.wishes-section [data-rv-mask] {
		opacity: 0.001;
		transform: translate3d(0, 108%, 0);
		transition:
			transform 1.2s var(--ease-editorial) var(--d, 0ms),
			opacity 0.6s ease-out var(--d, 0ms);
	}
	.wishes-section[data-revealed='true'] [data-rv-mask] {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.wishes-section [data-rv-line] {
		transform: scaleX(0);
		transform-origin: center;
		transition: transform 1.2s var(--ease-out) var(--d, 0ms);
	}
	.wishes-section[data-revealed='true'] [data-rv-line] {
		transform: scaleX(1);
	}

	/* ---------- Wish entries ---------- */
	.wish-entry {
		/* Skip rendering work for offscreen entries; `auto` remembers the real size once rendered */
		content-visibility: auto;
		contain-intrinsic-size: auto 180px;
	}

	/* Soft rise on mount (also for newly added / loaded-more entries) */
	.wishes-section:not([data-lite='true']) .wish-entry {
		animation: wish-in 0.8s var(--ease-out) calc(var(--i, 0) * 55ms) both;
	}
	@keyframes wish-in {
		from {
			opacity: 0;
			transform: translate3d(0, 14px, 0);
		}
		to {
			opacity: 1;
			transform: translate3d(0, 0, 0);
		}
	}

	.wishes-cta:focus-visible,
	.wishes-link:focus-visible {
		outline: 1px solid var(--ink-brand);
		outline-offset: 4px;
	}

	/* ---------- Watermark parallax (desktop, compositor only) ---------- */
	@supports (animation-timeline: view()) {
		@media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
			.wishes-section:not([data-lite='true']) {
				view-timeline-name: --wishes-stage;
				view-timeline-axis: block;
			}
			.wishes-section:not([data-lite='true']) .wishes-watermark {
				animation: wishes-watermark-scroll linear both;
				animation-timeline: --wishes-stage;
				animation-range: cover 0% cover 100%;
			}
		}
	}
	@keyframes wishes-watermark-scroll {
		from {
			translate: 0 8%;
		}
		to {
			translate: 0 -22%;
		}
	}

	/* ---------- Lite & reduced motion ---------- */
	.wishes-section[data-lite='true'] [data-rv],
	.wishes-section[data-lite='true'] [data-rv-mask],
	.wishes-section[data-lite='true'] [data-rv-line] {
		opacity: 1 !important;
		transform: none !important;
		transition: none !important;
	}

	@media (prefers-reduced-motion: reduce) {
		.wishes-section [data-rv],
		.wishes-section [data-rv-mask],
		.wishes-section [data-rv-line],
		.wishes-section .wish-entry,
		.wishes-section .wishes-watermark {
			opacity: 1 !important;
			transform: none !important;
			translate: none !important;
			transition: none !important;
			animation: none !important;
		}
	}
</style>
