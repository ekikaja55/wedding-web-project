<script lang="ts">
	import { toast } from '#lib/stores/toast.svelte.ts';
	import Icon from '#lib/components/icons/Icon.svelte';

	type Kind = 'success' | 'error' | 'info';

	const tone: Record<Kind, { border: string; text: string; ring: string; dot: string; label: string }> = {
		success: {
			border: 'border-status-success/50',
			text: 'text-status-success',
			ring: 'border-status-success/40',
			dot: 'bg-status-success',
			label: 'Berhasil'
		},
		error: {
			border: 'border-status-error/50',
			text: 'text-status-error',
			ring: 'border-status-error/40',
			dot: 'bg-status-error',
			label: 'Perhatian'
		},
		info: {
			border: 'border-ink-brand/35',
			text: 'text-ink-brand',
			ring: 'border-ink-brand/35',
			dot: 'bg-ink-brand',
			label: 'Informasi'
		}
	};

	const t = (kind: string) => tone[(kind as Kind) in tone ? (kind as Kind) : 'info'];
</script>

{#if toast.items.length > 0}
	<div
		class="pointer-events-none fixed top-4 right-4 left-4 z-[110] mx-auto flex max-w-md flex-col gap-2.5 sm:left-auto sm:mx-0 sm:w-full"
		style="top: max(1rem, env(safe-area-inset-top));"
		aria-live="polite"
		aria-atomic="false"
	>
		{#each toast.items as item (item.id)}
			{@const c = t(item.kind)}
			<div
				role={item.kind === 'error' ? 'alert' : 'status'}
				class="toast pointer-events-auto flex items-start gap-3 rounded-[1.25rem] border bg-surface/95 py-3 pr-1.5 pl-3.5 text-ink-primary shadow-2xs backdrop-blur-xs {c.border}"
			>
				<span
					class="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full border {c.ring} {c.text}"
				>
					{#if item.kind === 'success'}
						<Icon name="check" size={18} />
					{:else if item.kind === 'error'}
						<Icon name="cross" size={18} />
					{:else}
						<Icon name="envelope-open" size={18} />
					{/if}
				</span>

				<div class="min-w-0 flex-1 pt-0.5">
					<p
						class="inline-flex items-center gap-2 font-mono-tabular text-xs font-semibold tracking-[0.14em] uppercase {c.text}"
					>
						<span aria-hidden="true" class="size-1.5 rounded-full {c.dot}"></span>
						{c.label}
					</p>
					<p class="mt-1 font-sans text-[0.9375rem] leading-snug font-medium text-ink-primary">
						{item.message}
					</p>
				</div>

				<button
					type="button"
					onclick={() => toast.dismiss(item.id)}
					aria-label="Tutup notifikasi"
					class="toast-focus inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-transparent text-ink-secondary transition-colors duration-300 hover:border-ink-brand/50 hover:text-ink-primary"
				>
					<Icon name="cross" size={20} />
				</button>
			</div>
		{/each}
	</div>
{/if}

<style>
	.toast-focus:focus-visible {
		outline: 1px solid var(--ink-brand);
		outline-offset: 2px;
	}

	@keyframes toast-in {
		from { opacity: 0; transform: translateY(-0.75rem) scale(0.98); }
		to { opacity: 1; transform: translateY(0) scale(1); }
	}

	.toast {
		animation: toast-in 260ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	@media (prefers-reduced-motion: reduce) {
		.toast { animation: none; }
	}
</style>
