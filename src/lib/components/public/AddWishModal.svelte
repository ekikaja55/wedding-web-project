<script lang="ts">
	/**
	 * AddWishModal — Accessible Modal Dialog for Submitting Guest Wishes
	 * Enforces Upstash Redis 4x/10m spam protection with a live MM:SS countdown timer
	 * and disabled submit control (`cursor: not-allowed`).
	 */
	import { GUESTBOOK, type AttendanceStatus, type CommentItem } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import { toast } from '#lib/stores/toast.svelte.ts';

	interface Props {
		open: boolean;
		initialGuestName: string | null;
		rateLimitRemainingSeconds: number;
		onClose: () => void;
		onCreated: (item: CommentItem) => void;
		onRateLimitLock: (seconds: number) => void;
	}

	let {
		open,
		initialGuestName,
		rateLimitRemainingSeconds,
		onClose,
		onCreated,
		onRateLimitLock
	}: Props = $props();

	let senderName = $state('');
	let attendance = $state<AttendanceStatus>('hadir');
	let message = $state('');
	let hasInitializedName = $state(false);
	let isSubmitting = $state(false);
	let fieldError = $state<string | null>(null);
	let nameInputEl = $state<HTMLInputElement | null>(null);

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

	$effect(() => {
		if (open && !hasInitializedName && initialGuestName) {
			senderName = initialGuestName;
			hasInitializedName = true;
		}
		if (open) {
			fieldError = null;
			setTimeout(() => nameInputEl?.focus({ preventScroll: true }), 40);
		}
	});

	$effect(() => {
		if (!open || typeof document === 'undefined') return;
		const prevHtmlOverflow = document.documentElement.style.overflow;
		const prevBodyOverflow = document.body.style.overflow;
		document.documentElement.style.overflow = 'hidden';
		document.body.style.overflow = 'hidden';
		return () => {
			document.documentElement.style.overflow = prevHtmlOverflow;
			document.body.style.overflow = prevBodyOverflow;
		};
	});

	const isLocked = $derived(rateLimitRemainingSeconds > 0);

	const formattedLockTimer = $derived.by(() => {
		const total = Math.max(0, Math.floor(rateLimitRemainingSeconds));
		const mins = String(Math.floor(total / 60)).padStart(2, '0');
		const secs = String(total % 60).padStart(2, '0');
		return `${mins}:${secs}`;
	});

	function handleKeydown(event: KeyboardEvent) {
		if (open && event.key === 'Escape' && !isSubmitting) {
			event.preventDefault();
			onClose();
		}
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		if (isLocked || isSubmitting) return;

		const cleanName = senderName.trim();
		const cleanMessage = message.trim();

		if (cleanName.length < 2) {
			fieldError = 'Nama tamu minimal 2 karakter.';
			return;
		}
		if (cleanMessage.length > 0 && cleanMessage.length < 3) {
			fieldError =
				'Isi ucapan minimal 3 karakter, atau kosongkan jika hanya mengirim konfirmasi kehadiran.';
			return;
		}

		isSubmitting = true;
		fieldError = null;

		try {
			const response = await fetch('/api/comments', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					senderName: cleanName,
					attendance,
					message: cleanMessage
				})
			});

			const payload = (await response.json()) as {
				item?: CommentItem;
				error?: string;
				retryAfterSeconds?: number;
			};

			if (response.status === 429) {
				const retrySecs = Number(payload.retryAfterSeconds ?? 600);
				onRateLimitLock(retrySecs);
				fieldError =
					payload.error ??
					'Batas pengiriman tercapai. Silakan tunggu hingga hitung mundur selesai.';
				toast.error('Batas pengiriman tercapai (maksimal 4x dalam 10 menit).');
				return;
			}

			if (!response.ok || !payload.item) {
				fieldError = payload.error ?? 'Gagal menyimpan konfirmasi. Silakan coba lagi.';
				toast.error(fieldError);
				return;
			}

			onCreated(payload.item);
			message = '';
			toast.success(
				cleanMessage.length > 0
					? 'Terima kasih, konfirmasi kehadiran dan doa restu Anda telah tersimpan.'
					: 'Terima kasih, konfirmasi kehadiran Anda telah tersimpan.'
			);
			onClose();
		} catch {
			fieldError = 'Terjadi gangguan jaringan. Silakan periksa koneksi Anda.';
			toast.error(fieldError);
		} finally {
			isSubmitting = false;
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<div
		use:portal
		class="fixed inset-0 z-[90] overflow-y-auto overscroll-contain bg-ink-primary/55 backdrop-blur-xs"
		role="dialog"
		aria-modal="true"
		aria-labelledby="add-wish-modal-title"
		tabindex="-1"
	>
		<div class="relative flex min-h-full w-full p-4 py-6 sm:p-6">
			<!-- Backdrop Click Target -->
			<button
				type="button"
				aria-label="Tutup jendela ucapan"
				onclick={() => !isSubmitting && onClose()}
				class="fixed inset-0 z-0 h-full w-full cursor-default"
				tabindex="-1"
			></button>

			<!-- Modal Container -->
			<div class="arch-card arch-card-offset relative z-10 m-auto w-full max-w-lg bg-surface p-5 sm:p-8">
			<div class="flex items-start justify-between border-b border-hairline pb-4">
				<div>
					<span class="font-mono-tabular text-[11px] font-medium tracking-[0.2em] text-ink-brand uppercase">
						RSVP &amp; GUESTBOOK / KONFIRMASI &amp; DOA
					</span>
					<h3
						id="add-wish-modal-title"
						class="mt-1 font-display-title text-2xl font-semibold text-ink-primary"
					>
						Konfirmasi Kehadiran &amp; Ucapan
					</h3>
				</div>

				<button
					type="button"
					onclick={onClose}
					disabled={isSubmitting}
					aria-label="Tutup modal"
					class="-mt-1 -mr-2 inline-flex min-h-11 min-w-11 items-center justify-center text-ink-secondary transition-colors hover:text-ink-primary"
				>
					<Icon name="cross" size={20} />
				</button>
			</div>

			{#if isLocked}
				<div
					role="alert"
					data-testid="rate-limit-banner"
					class="mt-5 flex items-start gap-3 border border-status-error bg-subtle/45 p-4 text-ink-primary"
				>
					<Icon name="clock" size={20} class="mt-0.5 text-status-error" />
					<div class="text-xs leading-relaxed">
						<p class="font-mono-tabular font-semibold tracking-wider text-status-error uppercase">
							Pengiriman Dibatasi Sementara ({formattedLockTimer})
						</p>
						<p class="mt-1 text-ink-primary">
							Demi mencegah spam, pengiriman ucapan dibatasi maksimal 4 kali setiap 10 menit. Silakan tunggu
							<span class="font-mono-tabular font-semibold text-status-error">{formattedLockTimer}</span>
							untuk mengirim kembali.
						</p>
					</div>
				</div>
			{/if}

			{#if fieldError && !isLocked}
				<div
					role="alert"
					class="mt-5 border border-status-error bg-subtle/40 px-4 py-3 text-xs font-medium text-status-error"
				>
					{fieldError}
				</div>
			{/if}

			<form onsubmit={handleSubmit} class="mt-5 space-y-5" novalidate>
				<div>
					<div class="flex items-center justify-between">
						<label
							for="wish-sender-name"
							class="block font-mono-tabular text-xs font-medium tracking-[0.16em] text-ink-secondary uppercase"
						>
							Nama Tamu
						</label>
						<span class="font-mono-tabular text-[11px] text-ink-secondary">
							{senderName.length}/{GUESTBOOK.maxNameLength}
						</span>
					</div>
					<input
						bind:this={nameInputEl}
						id="wish-sender-name"
						name="senderName"
						type="text"
						required
						maxlength={GUESTBOOK.maxNameLength}
						disabled={isLocked || isSubmitting}
						bind:value={senderName}
						placeholder="Contoh: Adam & Sinta"
						class="mt-1.5 w-full border border-hairline bg-canvas/55 px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-ink-brand focus:ring-1 focus:ring-ink-brand disabled:opacity-60"
					/>
				</div>

				<!-- Attendance Selection (Hadir / Tidak Hadir) -->
				<fieldset disabled={isLocked || isSubmitting}>
					<legend class="block font-mono-tabular text-xs font-medium tracking-[0.16em] text-ink-secondary uppercase">
						Konfirmasi Kehadiran
					</legend>

					<div class="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
						<button
							type="button"
							onclick={() => (attendance = 'hadir')}
							data-testid="rsvp-option-hadir"
							aria-pressed={attendance === 'hadir'}
							class="flex flex-col items-start border p-3.5 text-left transition-all {attendance ===
							'hadir'
								? 'border-status-success bg-status-success/10 text-ink-primary shadow-2xs'
								: 'border-hairline bg-canvas/50 text-ink-secondary hover:border-ink-brand'}"
						>
							<span class="flex w-full items-center justify-between">
								<span class="font-display-title text-base font-bold text-ink-primary">
									Hadir
								</span>
								<span
									class="inline-flex h-5 w-5 items-center justify-center border {attendance ===
									'hadir'
										? 'border-status-success bg-status-success text-surface'
										: 'border-hairline bg-surface'}"
								>
									{#if attendance === 'hadir'}
										<Icon name="check" size={13} />
									{/if}
								</span>
							</span>
							<span class="mt-1 font-editorial-italic text-sm font-semibold text-ink-secondary">
								Ya, Insyaallah Hadir
							</span>
						</button>

						<button
							type="button"
							onclick={() => (attendance = 'tidak_hadir')}
							data-testid="rsvp-option-tidak-hadir"
							aria-pressed={attendance === 'tidak_hadir'}
							class="flex flex-col items-start border p-3.5 text-left transition-all {attendance ===
							'tidak_hadir'
								? 'border-ink-brand bg-subtle/65 text-ink-primary shadow-2xs'
								: 'border-hairline bg-canvas/50 text-ink-secondary hover:border-ink-brand'}"
						>
							<span class="flex w-full items-center justify-between">
								<span class="font-display-title text-base font-bold text-ink-primary">
									Tidak Hadir
								</span>
								<span
									class="inline-flex h-5 w-5 items-center justify-center border {attendance ===
									'tidak_hadir'
										? 'border-ink-brand bg-ink-brand text-surface'
										: 'border-hairline bg-surface'}"
								>
									{#if attendance === 'tidak_hadir'}
										<Icon name="check" size={13} />
									{/if}
								</span>
							</span>
							<span class="mt-1 font-editorial-italic text-sm font-semibold text-ink-secondary">
								Maaf, Berhalangan Hadir
							</span>
						</button>
					</div>
				</fieldset>

				<div>
					<div class="flex items-center justify-between">
						<label
							for="wish-message"
							class="block font-mono-tabular text-xs font-medium tracking-[0.16em] text-ink-secondary uppercase"
						>
							Doa &amp; Ucapan <span class="text-accent-cinnamon-text">(Opsional)</span>
						</label>
						<span class="font-mono-tabular text-[11px] text-ink-secondary">
							{message.length}/{GUESTBOOK.maxMessageLength}
						</span>
					</div>
					<textarea
						id="wish-message"
						name="message"
						rows="3"
						maxlength={GUESTBOOK.maxMessageLength}
						disabled={isLocked || isSubmitting}
						bind:value={message}
						placeholder="Tuliskan doa restu untuk mempelai (boleh dikosongkan jika hanya konfirmasi kehadiran)..."
						class="mt-1.5 w-full border border-hairline bg-canvas/55 px-3.5 py-2.5 text-sm leading-relaxed text-ink-primary placeholder:text-ink-secondary/60 focus:border-ink-brand focus:ring-1 focus:ring-ink-brand disabled:opacity-60"
					></textarea>
				</div>

				<div class="flex flex-col-reverse justify-end gap-3 border-t border-hairline pt-4 sm:flex-row">
					<button
						type="button"
						onclick={onClose}
						disabled={isSubmitting}
						class="inline-flex min-h-11 items-center justify-center border border-hairline bg-canvas px-5 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-secondary uppercase transition-colors hover:border-ink-primary hover:text-ink-primary"
					>
						Batal
					</button>

					<button
						type="submit"
						disabled={isLocked || isSubmitting}
						data-testid="submit-wish-btn"
						class="inline-flex min-h-11 items-center justify-center gap-2 bg-ink-brand px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-surface uppercase transition-colors hover:bg-ink-primary disabled:bg-ink-secondary/45 disabled:text-surface/80"
					>
						{#if isLocked}
							<Icon name="clock" size={16} />
							<span class="font-mono-tabular">Tunggu {formattedLockTimer}</span>
						{:else if isSubmitting}
							<span>Mengirim...</span>
						{:else}
							<Icon name="send" size={16} />
							<span>
								{message.trim().length > 0
									? 'Kirim Konfirmasi & Ucapan'
									: 'Kirim Konfirmasi Kehadiran'}
							</span>
						{/if}
					</button>
				</div>
			</form>
		</div>
		</div>
	</div>
{/if}
