<script lang="ts">
	/**
	 * BackToTopFab — Floating Architectural "Back to Top" Action Button
	 * Appears smoothly after scrolling past 400px.
	 * Positioned at `bottom-20 right-4` on mobile (safely above the centered floating bottom dock)
	 * and `md:bottom-6 md:right-5` on desktop (below the vertical sidebar navigation rail).
	 */
	import Icon from '#lib/components/icons/Icon.svelte';

	let isVisible = $state(false);

	$effect(() => {
		if (typeof window === 'undefined') return;

		const handleScroll = () => {
			isVisible = window.scrollY > 400;
		};

		handleScroll();
		window.addEventListener('scroll', handleScroll, { passive: true });
		return () => {
			window.removeEventListener('scroll', handleScroll);
		};
	});

	function scrollToTop() {
		if (typeof window === 'undefined') return;
		const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollTo({
			top: 0,
			behavior: prefersReduced ? 'auto' : 'smooth'
		});
	}
</script>

<div
	class="fixed right-4 bottom-20 z-40 transition-all duration-300 md:right-5 md:bottom-6 {isVisible
		? 'pointer-events-auto translate-y-0 opacity-100'
		: 'pointer-events-none translate-y-3 opacity-0'}"
>
	<button
		type="button"
		onclick={scrollToTop}
		data-testid="back-to-top-fab"
		aria-label="Kembali ke bagian atas halaman"
		title="Kembali ke Atas"
		class="group inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border border-ink-brand/50 bg-surface/95 px-3 py-2.5 text-ink-brand shadow-sm backdrop-blur-xs transition-all hover:border-ink-brand hover:bg-ink-brand hover:text-surface active:translate-y-px"
	>
		<Icon name="arrow-up" size={19} />
		<span class="hidden font-mono-tabular text-[11px] font-bold tracking-[0.18em] uppercase sm:inline">
			Atas
		</span>
	</button>
</div>
