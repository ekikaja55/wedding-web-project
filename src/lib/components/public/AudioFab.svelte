<script lang="ts">
	/**
	 * Persistent Audio Controller FAB (/bg_music.mp3)
	 * Positioned in the top-right architectural rail so it never collides with the mobile bottom dock.
	 * Exposes `playFromGesture()` so the #hero Cover Gate button triggers playback synchronously
	 * inside a user click gesture (satisfying iOS Safari & Chrome Android autoplay policies).
	 */
	import { SITE } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import { createLogger } from '#lib/utils/logger.ts';

	const log = createLogger('audio-fab');

	let audioEl = $state<HTMLAudioElement | null>(null);
	let isPlaying = $state(false);

	export async function playFromGesture(): Promise<void> {
		if (!audioEl) return;
		try {
			audioEl.volume = 0.75;
			await audioEl.play();
			isPlaying = true;
		} catch (error) {
			log.warn('Autoplay from gesture prevented by browser', error);
			isPlaying = false;
		}
	}

	async function togglePlayback() {
		if (!audioEl) return;
		if (!audioEl.paused) {
			audioEl.pause();
			isPlaying = false;
			return;
		}
		try {
			audioEl.volume = 0.75;
			await audioEl.play();
			isPlaying = true;
		} catch (error) {
			log.warn('Audio playback toggle failed', error);
			isPlaying = false;
		}
	}
</script>

<audio
	bind:this={audioEl}
	src={SITE.audioSrc}
	loop
	preload="metadata"
	onplay={() => (isPlaying = true)}
	onpause={() => (isPlaying = false)}
	onended={() => (isPlaying = false)}
></audio>

<div class="fixed top-4 right-4 z-40 sm:top-6 sm:right-6">
	<button
		type="button"
		onclick={togglePlayback}
		aria-label={isPlaying ? 'Jeda musik latar' : 'Putar musik latar'}
		aria-pressed={isPlaying}
		class="group inline-flex min-h-11 min-w-11 items-center gap-2.5 border border-ink-brand/40 bg-surface/95 px-3.5 py-2 text-ink-primary shadow-sm backdrop-blur-xs transition-all hover:border-ink-brand hover:bg-surface"
	>
		<span class="relative flex h-5 w-5 items-center justify-center text-ink-brand">
			{#if isPlaying}
				<Icon name="pause" size={18} />
			{:else}
				<Icon name="play" size={18} />
			{/if}
		</span>

		<!-- Acoustic Soundwave Bars -->
		<span class="flex h-3.5 items-end gap-0.5" aria-hidden="true">
			<span
				class="w-0.5 bg-ink-brand transition-all {isPlaying
					? 'h-3.5 animate-soundbar'
					: 'h-1.5 opacity-45'}"
			></span>
			<span
				class="w-0.5 bg-accent-cinnamon transition-all [animation-delay:180ms] {isPlaying
					? 'h-2.5 animate-soundbar'
					: 'h-1 opacity-45'}"
			></span>
			<span
				class="w-0.5 bg-ink-brand transition-all [animation-delay:340ms] {isPlaying
					? 'h-3 animate-soundbar'
					: 'h-2 opacity-45'}"
			></span>
			<span
				class="w-0.5 bg-accent-cinnamon transition-all [animation-delay:120ms] {isPlaying
					? 'h-2 animate-soundbar'
					: 'h-1 opacity-45'}"
			></span>
		</span>

		<span class="hidden font-mono-tabular text-[11px] font-medium tracking-widest text-ink-secondary uppercase sm:inline">
			{isPlaying ? 'Audio On' : 'Audio Paused'}
		</span>
	</button>
</div>
