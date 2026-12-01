<script lang="ts">
	/**
	 * Persistent audio controller. Exposes `playFromGesture()` so the CurtainGate
	 * button can start playback synchronously inside a user click (iOS/Android autoplay policy).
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
		class="audio-fab group inline-flex min-h-11 min-w-11 items-center justify-center gap-3 rounded-full border border-ink-brand/55 bg-surface px-3 text-ink-brand shadow-sm transition-colors duration-500 hover:border-ink-brand sm:pr-5 sm:pl-3.5"
	>
		<span class="relative flex size-5 items-center justify-center">
			{#if isPlaying}
				<Icon name="pause" size={18} />
			{:else}
				<Icon name="play" size={18} />
			{/if}
		</span>

		<!-- Soundwave: thin bars -->
		<span class="flex h-3.5 items-end gap-[3px]" aria-hidden="true">
			<span
				class="w-px bg-ink-brand {isPlaying
					? 'h-3.5 animate-soundbar motion-reduce:animate-none'
					: 'h-1.5 opacity-45'}"
			></span>
			<span
				class="w-px bg-accent-cinnamon [animation-delay:180ms] {isPlaying
					? 'h-2.5 animate-soundbar motion-reduce:animate-none'
					: 'h-1 opacity-45'}"
			></span>
			<span
				class="w-px bg-ink-brand [animation-delay:340ms] {isPlaying
					? 'h-3 animate-soundbar motion-reduce:animate-none'
					: 'h-2 opacity-45'}"
			></span>
			<span
				class="w-px bg-accent-cinnamon [animation-delay:120ms] {isPlaying
					? 'h-2 animate-soundbar motion-reduce:animate-none'
					: 'h-1 opacity-45'}"
			></span>
		</span>

		<span class="hidden font-sans text-sm font-medium text-ink-primary sm:inline">
			{isPlaying ? 'Musik menyala' : 'Musik dijeda'}
		</span>
	</button>
</div>

<style>
	.audio-fab:focus-visible {
		outline: 1px solid var(--ink-brand);
		outline-offset: 4px;
	}
</style>
