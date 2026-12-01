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
		class="modal-backdrop fixed inset-0 z-[90] overflow-y-auto overscroll-contain bg-ink-primary/55 backdrop-blur-xs"
		role="dialog"
		aria-modal="true"
		aria-labelledby="add-wish-modal-title"
		tabindex="-1"
	>
		<div class="relative flex min-h-full w-full items-end justify-center sm:items-center sm:p-6">
			<!-- Backdrop click target -->
			<button
				type="button"
				aria-label="Tutup jendela ucapan"
				onclick={() => !isSubmitting && onClose()}
				class="fixed inset-0 z-0 h-full w-full cursor-default"
				tabindex="-1"
			></button>

			<!-- Sheet (mobile) / Modal (sm+) -->
			<div
				class="sheet relative z-10 max-h-[92dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-[1.75rem] border border-b-0 border-ink-brand/35 bg-surface px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xs sm:max-h-none sm:overflow-visible sm:rounded-[1.75rem] sm:border-b sm:p-7"
			>
				<!-- Grabber (mobile only) -->
				<div aria-hidden="true" class="mx-auto mb-4 h-1 w-10 rounded-full bg-ink-brand/35 sm:hidden"></div>

				<!-- Header -->
				<div class="flex items-start justify-between gap-4">
					<div>
						<span class="inline-flex items-center gap-2 font-mono-tabular text-xs font-semibold tracking-[0.16em] text-ink-brand uppercase">
							<span aria-hidden="true" class="size-1.5 rounded-full bg-ink-brand"></span>
							RSVP &amp; Guestbook
						</span>
						<h3
							id="add-wish-modal-title"
							class="mt-2 font-editorial text-3xl leading-tight font-medium text-ink-primary italic"
						>
							Konfirmasi Kehadiran &amp; Ucapan
						</h3>
					</div>

					<button
						type="button"
						onclick={onClose}
						disabled={isSubmitting}
						aria-label="Tutup modal"
						class="modal-focus -mt-1 -mr-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-transparent text-ink-secondary transition-colors duration-300 hover:border-ink-brand/50 hover:text-ink-primary disabled:opacity-50"
					>
						<Icon name="cross" size={20} />
					</button>
				</div>

				<div class="mt-4 h-px w-full bg-gradient-to-r from-transparent via-ink-brand/35 to-transparent"></div>

				{#if isLocked}
					<div
						role="alert"
						data-testid="rate-limit-banner"
						class="mt-5 flex items-start gap-3 rounded-2xl border border-status-error/50 bg-subtle/45 p-4 text-ink-primary"
					>
						<span class="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-status-error/40 text-status-error">
							<Icon name="clock" size={18} />
						</span>
						<div class="text-[0.8125rem] leading-relaxed sm:text-sm">
							<p class="font-mono-tabular font-semibold tracking-wider text-status-error uppercase">
								Pengiriman Dibatasi ({formattedLockTimer})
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
						class="mt-5 rounded-2xl border border-status-error/50 bg-subtle/40 px-4 py-3 text-[0.8125rem] font-medium text-status-error sm:text-sm"
					>
						{fieldError}
					</div>
				{/if}

				<form onsubmit={handleSubmit} class="mt-5 space-y-5" novalidate>
					<!-- Nama -->
					<div>
						<div class="flex items-center justify-between px-1">
							<label
								for="wish-sender-name"
								class="font-mono-tabular text-xs font-semibold tracking-[0.12em] text-ink-primary uppercase"
							>
								Nama Tamu
							</label>
							<span class="font-mono-tabular text-xs font-medium text-ink-secondary">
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
							class="modal-focus mt-1.5 min-h-12 w-full rounded-full border border-ink-brand/45 bg-canvas/65 px-5 py-2.5 text-base text-ink-primary transition-colors duration-300 placeholder:text-ink-secondary/85 hover:border-ink-brand/70 focus:border-ink-brand disabled:opacity-60"
						/>
					</div>

					<!-- Kehadiran -->
					<fieldset disabled={isLocked || isSubmitting}>
						<legend class="px-1 font-mono-tabular text-xs font-semibold tracking-[0.12em] text-ink-primary uppercase">
							Konfirmasi Kehadiran
						</legend>

						<div class="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
							{#each [
								{ value: 'hadir', title: 'Hadir', sub: 'Ya, Insyaallah Hadir', testid: 'rsvp-option-hadir' },
								{ value: 'tidak_hadir', title: 'Tidak Hadir', sub: 'Maaf, Berhalangan Hadir', testid: 'rsvp-option-tidak-hadir' }
							] as opt (opt.value)}
								{@const selected = attendance === opt.value}
								<button
									type="button"
									onclick={() => (attendance = opt.value as AttendanceStatus)}
									data-testid={opt.testid}
									aria-pressed={selected}
									class="modal-focus relative flex min-h-12 flex-col items-start rounded-2xl border px-4 py-3 text-left transition-colors duration-300 disabled:opacity-60 {selected
										? 'border-ink-brand bg-subtle/65 text-ink-brand'
										: 'border-ink-brand/35 bg-canvas/55 text-ink-secondary hover:border-ink-brand/70 hover:text-ink-primary'}"
								>
									<span class="font-mono-tabular text-xs font-semibold tracking-[0.14em] uppercase">
										{opt.title}
									</span>
									<span class="mt-1 font-sans text-[0.9375rem] leading-snug font-medium {selected ? 'text-ink-primary' : 'text-ink-secondary'}">
										{opt.sub}
									</span>
									<span
										aria-hidden="true"
										class="absolute top-3.5 right-4 size-2 rounded-full bg-ink-brand transition-opacity duration-300 {selected
											? 'opacity-100'
											: 'opacity-0'}"
									></span>
								</button>
							{/each}
						</div>
					</fieldset>

					<!-- Ucapan -->
					<div>
						<div class="flex items-center justify-between px-1">
							<label
								for="wish-message"
								class="font-mono-tabular text-xs font-semibold tracking-[0.12em] text-ink-primary uppercase"
							>
								Doa &amp; Ucapan <span class="font-sans text-xs font-medium tracking-normal text-accent-cinnamon-text normal-case">(opsional)</span>
							</label>
							<span class="font-mono-tabular text-xs font-medium text-ink-secondary">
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
							class="modal-focus mt-1.5 w-full resize-none rounded-2xl border border-ink-brand/45 bg-canvas/65 px-5 py-3 text-base leading-relaxed text-ink-primary transition-colors duration-300 placeholder:text-ink-secondary/85 hover:border-ink-brand/70 focus:border-ink-brand disabled:opacity-60"
						></textarea>
					</div>

					<!-- Actions -->
					<div class="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
						<button
							type="button"
							onclick={onClose}
							disabled={isSubmitting}
							class="modal-focus inline-flex min-h-12 items-center justify-center rounded-full border border-ink-brand/50 px-6 py-2.5 text-[0.8125rem] font-semibold tracking-[0.14em] text-ink-primary uppercase transition-colors duration-300 hover:border-ink-brand hover:text-ink-brand disabled:opacity-50 sm:text-sm"
						>
							Batal
						</button>

						<button
							type="submit"
							disabled={isLocked || isSubmitting}
							data-testid="submit-wish-btn"
							class="modal-focus inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink-brand px-6 py-2.5 text-[0.8125rem] font-semibold tracking-[0.14em] text-surface uppercase transition-colors duration-300 hover:bg-ink-primary disabled:cursor-not-allowed disabled:bg-ink-secondary/55 disabled:text-surface/90 sm:text-sm"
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

<style>
	.modal-focus:focus-visible {
		outline: 1px solid var(--ink-brand);
		outline-offset: 2px;
	}

	@keyframes backdrop-in {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	@keyframes sheet-up {
		from { transform: translateY(100%); }
		to { transform: translateY(0); }
	}

	@keyframes modal-in {
		from { opacity: 0; transform: translateY(0.75rem) scale(0.98); }
		to { opacity: 1; transform: translateY(0) scale(1); }
	}

	.modal-backdrop {
		animation: backdrop-in 250ms ease-out;
	}

	/* Mobile: geser naik dari bawah */
	.sheet {
		animation: sheet-up 320ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	/* sm+: fade + sedikit naik */
	@media (min-width: 640px) {
		.sheet {
			animation: modal-in 220ms cubic-bezier(0.22, 1, 0.36, 1);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.modal-backdrop,
		.sheet {
			animation: none;
		}
	}
</style>
