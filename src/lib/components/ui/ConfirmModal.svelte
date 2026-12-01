<script lang="ts">
	/**
	 * ConfirmModal — Accessible Confirmation Dialog (Portal to document.body)
	 * Replaces native browser `window.confirm()` with editorial-aligned confirmation dialogs.
	 */
	import Icon from '#lib/components/icons/Icon.svelte';

	interface Props {
		open: boolean;
		eyebrow?: string;
		title: string;
		description: string;
		details?: string[];
		confirmLabel?: string;
		cancelLabel?: string;
		tone?: 'danger' | 'brand';
		busy?: boolean;
		onConfirm: () => void;
		onCancel: () => void;
	}

	let {
		open,
		eyebrow = 'Konfirmasi Tindakan',
		title,
		description,
		details = [],
		confirmLabel = 'Ya, Lanjutkan',
		cancelLabel = 'Batal',
		tone = 'danger',
		busy = false,
		onConfirm,
		onCancel
	}: Props = $props();

	let cancelBtnEl = $state<HTMLButtonElement | null>(null);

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
		if (!open || typeof document === 'undefined') return;
		const prevHtmlOverflow = document.documentElement.style.overflow;
		const prevBodyOverflow = document.body.style.overflow;
		document.documentElement.style.overflow = 'hidden';
		document.body.style.overflow = 'hidden';
		setTimeout(() => cancelBtnEl?.focus({ preventScroll: true }), 40);
		return () => {
			document.documentElement.style.overflow = prevHtmlOverflow;
			document.body.style.overflow = prevBodyOverflow;
		};
	});

	function handleKeydown(event: KeyboardEvent) {
		if (open && event.key === 'Escape' && !busy) {
			event.preventDefault();
			onCancel();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<div
		use:portal
		class="confirm-backdrop fixed inset-0 z-[90] overflow-y-auto overscroll-contain bg-ink-primary/55 backdrop-blur-xs"
		role="alertdialog"
		aria-modal="true"
		aria-labelledby="confirm-modal-title"
		aria-describedby="confirm-modal-desc"
		tabindex="-1"
	>
		<div class="relative flex min-h-full w-full items-end justify-center sm:items-center sm:p-6">
			<button
				type="button"
				aria-label="Tutup dialog konfirmasi"
				onclick={() => !busy && onCancel()}
				class="fixed inset-0 z-0 h-full w-full cursor-default"
				tabindex="-1"
			></button>

			<div
				class="confirm-sheet relative z-10 max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[1.75rem] border border-b-0 border-ink-brand/35 bg-surface px-6 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-md sm:rounded-[1.75rem] sm:border-b sm:p-7"
			>
				<div aria-hidden="true" class="mx-auto mb-4 h-1 w-10 rounded-full bg-ink-brand/35 sm:hidden"></div>

				<div class="flex items-start justify-between gap-4">
					<div>
						<span
							class="inline-flex items-center gap-2 font-mono-tabular text-xs font-semibold tracking-[0.14em] uppercase {tone ===
							'danger'
								? 'text-status-error'
								: 'text-ink-brand'}"
						>
							<span
								aria-hidden="true"
								class="size-1.5 rounded-full {tone === 'danger' ? 'bg-status-error' : 'bg-ink-brand'}"
							></span>
							{eyebrow}
						</span>
						<h3
							id="confirm-modal-title"
							class="mt-2 font-editorial text-3xl leading-tight font-medium text-ink-primary italic"
						>
							{title}
						</h3>
					</div>

					<button
						type="button"
						onclick={onCancel}
						disabled={busy}
						aria-label="Tutup konfirmasi"
						class="-mt-1 -mr-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-transparent text-ink-secondary transition-colors hover:border-ink-brand/50 hover:text-ink-primary disabled:opacity-50"
					>
						<Icon name="cross" size={20} />
					</button>
				</div>

				<div class="mt-4 h-px w-full bg-ink-brand/20"></div>

				<p id="confirm-modal-desc" class="mt-4 font-sans text-[0.9375rem] leading-relaxed text-ink-primary">
					{description}
				</p>

				{#if details.length > 0}
					<ul
						class="mt-4 space-y-2 rounded-2xl border border-ink-brand/20 bg-canvas/70 px-4 py-3.5 text-sm text-ink-secondary"
					>
						{#each details as detail, idx (idx)}
							<li class="flex items-start gap-2.5">
								<span
									aria-hidden="true"
									class="mt-2 size-1.5 shrink-0 rounded-full {tone === 'danger'
										? 'bg-status-error'
										: 'bg-ink-brand'}"
								></span>
								<span>{detail}</span>
							</li>
						{/each}
					</ul>
				{/if}

				<div class="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
					<button
						bind:this={cancelBtnEl}
						type="button"
						onclick={onCancel}
						disabled={busy}
						data-testid="confirm-modal-cancel"
						class="inline-flex min-h-12 items-center justify-center rounded-full border border-ink-brand/50 px-6 py-2.5 text-sm font-semibold text-ink-primary transition-colors hover:border-ink-brand hover:text-ink-brand disabled:opacity-50"
					>
						{cancelLabel}
					</button>

					<button
						type="button"
						onclick={onConfirm}
						disabled={busy}
						data-testid="confirm-modal-accept"
						class="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-surface transition-colors disabled:opacity-55 {tone ===
						'danger'
							? 'bg-status-error hover:bg-ink-primary'
							: 'bg-ink-brand hover:bg-ink-primary'}"
					>
						<span>{busy ? 'Memproses...' : confirmLabel}</span>
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	@keyframes confirm-fade {
		from { opacity: 0; }
		to { opacity: 1; }
	}
	@keyframes confirm-up {
		from { transform: translateY(100%); }
		to { transform: translateY(0); }
	}
	@keyframes confirm-pop {
		from { opacity: 0; transform: translateY(0.75rem) scale(0.98); }
		to { opacity: 1; transform: translateY(0) scale(1); }
	}
	.confirm-backdrop {
		animation: confirm-fade 220ms ease-out;
	}
	.confirm-sheet {
		animation: confirm-up 280ms cubic-bezier(0.22, 1, 0.36, 1);
	}
	@media (min-width: 640px) {
		.confirm-sheet {
			animation: confirm-pop 200ms cubic-bezier(0.22, 1, 0.36, 1);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.confirm-backdrop,
		.confirm-sheet {
			animation: none;
		}
	}
</style>
