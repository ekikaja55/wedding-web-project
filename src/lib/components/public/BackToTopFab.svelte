<script lang="ts">
	/**
	 * BackToTopFab — appears after 400px of scroll.
	 * Mobile: above the bottom dock. Desktop: bottom-right, below the nav rail.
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
		return () => window.removeEventListener('scroll', handleScroll);
	});

	function scrollToTop() {
		if (typeof window === 'undefined') return;
		const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
	}
</script>

<div
	inert={!isVisible}
	class="fixed right-4 bottom-20 z-40 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none md:right-5 md:bottom-6 {isVisible
		? 'translate-y-0 opacity-100'
		: 'pointer-events-none translate-y-3 opacity-0'}"
>
	<button
		type="button"
		onclick={scrollToTop}
		data-testid="back-to-top-fab"
		aria-label="Kembali ke bagian atas halaman"
		title="Kembali ke atas"
		class="top-fab group inline-flex size-12 items-center justify-center rounded-full border border-ink-brand/55 bg-surface text-ink-brand shadow-sm transition-colors duration-500 hover:border-ink-brand hover:bg-ink-brand hover:text-surface"
	>
		<Icon name="arrow-up" size={20} />
	</button>
</div>

<style>
	.top-fab:focus-visible {
		outline: 1px solid var(--ink-brand);
		outline-offset: 4px;
	}
</style>
