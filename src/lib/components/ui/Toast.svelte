<script lang="ts">
	import { toast } from '#lib/stores/toast.svelte.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
</script>

{#if toast.items.length > 0}
	<div
		class="pointer-events-none fixed top-4 right-4 left-4 z-[110] mx-auto flex max-w-md flex-col gap-2.5 sm:left-auto sm:mx-0 sm:w-full"
		aria-live="polite"
		aria-atomic="false"
	>
		{#each toast.items as item (item.id)}
			<div
				role={item.kind === 'error' ? 'alert' : 'status'}
				class="pointer-events-auto flex items-start gap-3 border bg-surface px-4 py-3 text-ink-primary shadow-sm transition-all {item.kind ===
				'error'
					? 'border-status-error'
					: item.kind === 'success'
						? 'border-status-success'
						: 'border-ink-brand'}"
			>
				<div
					class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center {item.kind === 'error'
						? 'text-status-error'
						: item.kind === 'success'
							? 'text-status-success'
							: 'text-ink-brand'}"
				>
					{#if item.kind === 'success'}
						<Icon name="check" size={18} />
					{:else if item.kind === 'error'}
						<Icon name="cross" size={18} />
					{:else}
						<Icon name="envelope-open" size={18} />
					{/if}
				</div>

				<div class="min-w-0 flex-1">
					<p class="font-mono-tabular text-[11px] font-medium tracking-widest uppercase {item.kind ===
					'error'
						? 'text-status-error'
						: item.kind === 'success'
							? 'text-status-success'
							: 'text-ink-brand'}">
						{item.kind === 'error' ? 'Perhatian' : item.kind === 'success' ? 'Berhasil' : 'Informasi'}
					</p>
					<p class="mt-0.5 text-sm leading-snug text-ink-primary">{item.message}</p>
				</div>

				<button
					type="button"
					onclick={() => toast.dismiss(item.id)}
					aria-label="Tutup notifikasi"
					class="-my-1.5 -mr-2 inline-flex min-h-11 min-w-11 items-center justify-center text-ink-secondary transition-colors hover:text-ink-primary"
				>
					<Icon name="cross" size={18} />
				</button>
			</div>
		{/each}
	</div>
{/if}
