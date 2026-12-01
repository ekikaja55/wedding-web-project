<script lang="ts">
	/**
	 * PerformanceLiteBadge — Hardware & Runtime FPS Adaptive Mode Lite Control
	 * - Auto-activates Lite Mode before heavy animations run on low-end devices.
	 * - On mid/high-end devices, runs a lightweight FPS probe during initial interaction;
	 *   if FPS drops < 40, surfaces the orange notification badge to opt into Mode Lite.
	 * - When Mode Lite is already active, provides a calm, non-pulsing indicator chip
	 *   allowing the user to inspect or switch back to Full Animation if desired.
	 */
	import Icon from '#lib/components/icons/Icon.svelte';
	import { liteMode } from '#lib/stores/performance.svelte.ts';
	import { toast } from '#lib/stores/toast.svelte.ts';

	let isBadgeDismissed = $state(false);
	let isModalOpen = $state(false);

	$effect(() => {
		if (typeof window === 'undefined') return;
		if (liteMode.active || liteMode.lowEndDetected || liteMode.userDeclined) return;

		// Runtime FPS probe during scroll/animations (triggers badge if FPS drops < 40)
		let frameCount = 0;
		let startTime = performance.now();
		let rafId = 0;
		let probeSamples = 0;

		const measureFps = (now: number) => {
			frameCount += 1;
			const elapsed = now - startTime;
			if (elapsed >= 1200) {
				const fps = (frameCount / elapsed) * 1000;
				probeSamples += 1;
				if (fps < 40) {
					liteMode.markLowEnd();
					return;
				}
				frameCount = 0;
				startTime = now;
			}
			if (probeSamples < 5 && !liteMode.lowEndDetected && !liteMode.active) {
				rafId = window.requestAnimationFrame(measureFps);
			}
		};

		rafId = window.requestAnimationFrame(measureFps);
		return () => {
			if (rafId) window.cancelAnimationFrame(rafId);
		};
	});

	function activateLiteMode() {
		liteMode.enable(true);
		isBadgeDismissed = true;
		isModalOpen = false;
		toast.success('Mode Lite diaktifkan. Animasi dan efek berat telah disederhanakan.');
	}

	function enableFullAnimation() {
		liteMode.disable(true);
		isBadgeDismissed = true;
		isModalOpen = false;
		toast.info('Animasi penuh diaktifkan kembali.');
	}

	function declineLiteMode() {
		liteMode.disable(true);
		isBadgeDismissed = true;
		isModalOpen = false;
	}

	function portal(node: HTMLElement) {
		if (typeof document === 'undefined') return {};
		document.body.appendChild(node);
		return {
			destroy() {
				if (node.parentNode === document.body) {
					document.body.removeChild(node);
				}
			}
		};
	}

	function handleKeydown(event: KeyboardEvent) {
		if (isModalOpen && event.key === 'Escape') {
			event.preventDefault();
			isModalOpen = false;
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if liteMode.active}
	<!-- Calm, zero-animation indicator when Mode Lite is active -->
	<div class="fixed top-17 right-4 z-40 sm:top-19 sm:right-6">
		<button
			type="button"
			onclick={() => (isModalOpen = true)}
			data-testid="perf-lite-active-badge"
			aria-label="Mode Lite aktif (Klik untuk pengaturan performa)"
			title="Mode Lite Aktif"
			class="group relative inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border border-ink-brand/45 bg-surface px-2.5 py-2 text-ink-brand shadow-xs transition-colors hover:border-ink-brand hover:bg-ink-brand hover:text-surface sm:px-3.5"
		>
			<Icon name="gauge" size={19} />
			<span class="hidden font-mono-tabular text-[11px] font-semibold tracking-[0.16em] uppercase sm:inline">
				Mode Lite
			</span>
		</button>
	</div>
{:else if liteMode.lowEndDetected && !isBadgeDismissed}
	<!-- Positioned directly below AudioFab (top-17 right-4 on mobile, sm:top-19 sm:right-6 on desktop) -->
	<div class="fixed top-17 right-4 z-40 sm:top-19 sm:right-6">
		<button
			type="button"
			onclick={() => (isModalOpen = true)}
			data-testid="perf-lite-badge"
			aria-label="Notifikasi optimasi performa perangkat (Buka pengaturan Mode Lite)"
			title="Optimasi Performa (Mode Lite)"
			class="group relative inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border-2 border-[#D96B27] bg-[#FFF4EC] px-2.5 py-2 text-[#A84308] shadow-sm transition-colors hover:bg-[#D96B27] hover:text-surface sm:px-3.5"
		>
			<span class="absolute -top-1.5 -left-1.5 flex h-3 w-3" aria-hidden="true">
				<span class="relative inline-flex h-3 w-3 rounded-full border border-surface bg-[#D96B27]"></span>
			</span>

			<Icon name="gauge" size={19} />

			<span class="hidden font-mono-tabular text-[11px] font-bold tracking-[0.16em] uppercase sm:inline">
				Mode Lite
			</span>
		</button>
	</div>
{/if}

{#if isModalOpen}
	<div
		use:portal
		class="fixed inset-0 z-[90] overflow-y-auto overscroll-contain bg-ink-primary/65"
		role="dialog"
		aria-modal="true"
		aria-labelledby="lite-mode-modal-title"
		tabindex="-1"
	>
		<div class="relative flex min-h-full w-full p-4 py-6 sm:p-6">
			<button
				type="button"
				aria-label="Tutup jendela optimasi performa"
				onclick={() => (isModalOpen = false)}
				class="fixed inset-0 z-0 h-full w-full cursor-default"
				tabindex="-1"
			></button>

			<div class="arch-card arch-card-offset relative z-10 m-auto w-full max-w-md border-[#D96B27] bg-surface p-6 sm:p-7">
				<div class="flex items-start justify-between border-b border-hairline pb-3.5">
					<div class="flex items-center gap-2.5">
						<span class="inline-flex h-9 w-9 items-center justify-center border border-[#D96B27] bg-[#FFF4EC] text-[#B84A0E]">
							<Icon name="gauge" size={19} />
						</span>
						<div>
							<span class="font-mono-tabular text-[10px] font-bold tracking-[0.2em] text-[#B84A0E] uppercase">
								PERFORMA PERANGKAT
							</span>
							<h3
								id="lite-mode-modal-title"
								class="font-display-title text-xl font-semibold text-ink-primary"
							>
								Optimasi Animasi Halaman
							</h3>
						</div>
					</div>

					<button
						type="button"
						onclick={() => (isModalOpen = false)}
						aria-label="Tutup modal"
						class="-mt-1 -mr-2 inline-flex min-h-10 min-w-10 items-center justify-center text-ink-secondary hover:text-ink-primary"
					>
						<Icon name="cross" size={19} />
					</button>
				</div>

				{#if liteMode.active}
					<p class="mt-4 text-sm leading-relaxed text-ink-primary">
						<strong>Mode Lite</strong> sedang aktif untuk menjaga guliran halaman tetap mulus,
						ringan, dan bebas patah-patah di perangkat Anda. Anda dapat beralih kembali ke
						animasi penuh kapan saja.
					</p>

					<div class="mt-6 flex flex-col gap-2.5">
						<button
							type="button"
							onclick={() => (isModalOpen = false)}
							class="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-ink-brand px-5 py-2.5 font-mono-tabular text-xs font-bold tracking-[0.16em] text-surface uppercase transition-colors hover:bg-ink-primary"
						>
							<Icon name="check" size={16} />
							<span>Tetap Gunakan Mode Lite</span>
						</button>

						<button
							type="button"
							onclick={enableFullAnimation}
							data-testid="enable-full-mode-btn"
							class="inline-flex min-h-11 w-full items-center justify-center border border-hairline bg-canvas px-5 py-2.5 font-mono-tabular text-xs font-semibold tracking-[0.14em] text-ink-secondary uppercase transition-colors hover:border-ink-primary hover:text-ink-primary"
						>
							<span>Aktifkan Animasi Penuh</span>
						</button>
					</div>
				{:else}
					<p class="mt-4 text-sm leading-relaxed text-ink-primary">
						Sistem mendeteksi perangkat Anda saat ini bekerja ekstra dalam merender efek visual halaman.
						Aktifkan <strong>Mode Lite</strong> untuk menyederhanakan animasi dan efek blur agar guliran
						halaman terasa jauh lebih ringan dan bebas patah-patah.
					</p>

					<div class="mt-6 flex flex-col gap-2.5">
						<button
							type="button"
							onclick={activateLiteMode}
							data-testid="activate-lite-mode-btn"
							class="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-[#C85A17] px-5 py-2.5 font-mono-tabular text-xs font-bold tracking-[0.16em] text-surface uppercase transition-colors hover:bg-ink-primary"
						>
							<Icon name="check" size={16} />
							<span>Aktifkan Mode Lite</span>
						</button>

						<button
							type="button"
							onclick={declineLiteMode}
							data-testid="decline-lite-mode-btn"
							class="inline-flex min-h-11 w-full items-center justify-center border border-hairline bg-canvas px-5 py-2.5 font-mono-tabular text-xs font-semibold tracking-[0.14em] text-ink-secondary uppercase transition-colors hover:border-ink-primary hover:text-ink-primary"
						>
							<span>Tetap Gunakan Animasi Penuh</span>
						</button>
					</div>
				{/if}
			</div>
		</div>
	</div>
{/if}
