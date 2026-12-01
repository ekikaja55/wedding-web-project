<script lang="ts">
	/**
	 * SortableCommentRow — Draggable comment item powered by `@dnd-kit/svelte/sortable`
	 * Provides tactile drag handle (desktop + touch) alongside accessible Up/Down fallback buttons.
	 */
	import { createSortable } from '@dnd-kit/svelte/sortable';
	import Icon from '#lib/components/icons/Icon.svelte';
	import type { AdminCommentItem } from '../../../routes/admin/comments/+page.server.ts';

	interface Props {
		item: AdminCommentItem;
		index: number;
		total: number;
		disabled?: boolean;
		formatDateTime: (iso: string) => string;
		onMoveUp: (index: number) => void;
		onMoveDown: (index: number) => void;
	}

	let {
		item,
		index,
		total,
		disabled = false,
		formatDateTime,
		onMoveUp,
		onMoveDown
	}: Props = $props();

	const sortable = createSortable({
		get id() {
			return item.id;
		},
		get index() {
			return index;
		},
		get disabled() {
			return disabled;
		}
	});
</script>

<article
	{@attach (node: HTMLElement) => sortable.attach(node)}
	data-testid="sortable-comment-row"
	data-comment-id={item.id}
	class="flex items-start gap-3 rounded-2xl border bg-surface p-4 transition-shadow sm:items-center sm:gap-4 sm:p-5 {sortable.isDragging
		? 'relative z-20 border-ink-brand bg-subtle/50 shadow-lg ring-2 ring-ink-brand/35'
		: 'border-ink-brand/25'}"
>
	<!-- Tactile Drag Handle -->
	<button
		{@attach (node: HTMLElement) => sortable.attachHandle(node)}
		type="button"
		{disabled}
		aria-label="Seret untuk memindahkan ucapan {item.senderName}"
		title="Seret untuk mengubah urutan"
		class="inline-flex min-h-11 min-w-11 shrink-0 touch-none items-center justify-center rounded-xl border border-ink-brand/25 bg-canvas text-ink-brand transition-colors hover:border-ink-brand hover:bg-subtle/60 active:cursor-grabbing disabled:opacity-40 cursor-grab"
	>
		<Icon name="grip" size={20} />
	</button>

	<!-- Live Position Pill (#1, #2, ...) -->
	<span
		class="inline-flex min-w-11 shrink-0 items-center justify-center rounded-full border border-ink-brand/35 bg-subtle/60 px-3 py-1 font-mono-tabular text-xs font-semibold text-ink-primary"
	>
		#{index + 1}
	</span>

	<!-- Content -->
	<div class="min-w-0 flex-1">
		<div class="flex flex-wrap items-center gap-2">
			<h2 class="text-base font-semibold text-ink-primary">
				{item.senderName}
			</h2>
			<span
				class="rounded-full border px-2.5 py-0.5 text-xs font-semibold {item.attendance ===
				'tidak_hadir'
					? 'border-ink-brand/35 bg-subtle/60 text-ink-secondary'
					: 'border-status-success/45 bg-status-success/10 text-status-success'}"
			>
				{item.attendance === 'tidak_hadir' ? 'Tidak Hadir' : 'Hadir'}
			</span>
			<span class="font-mono-tabular text-xs text-ink-secondary">
				{formatDateTime(item.createdAt)}
			</span>
		</div>

		{#if item.message.trim().length > 0}
			<p class="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
				{item.message}
			</p>
		{:else}
			<p class="mt-1.5 text-sm text-ink-secondary">
				Hanya konfirmasi kehadiran (tidak tampil di daftar ucapan publik)
			</p>
		{/if}
	</div>

	<!-- Accessible Fallback Up/Down Controls -->
	<div class="flex shrink-0 items-center gap-1.5">
		<button
			type="button"
			onclick={() => onMoveUp(index)}
			disabled={disabled || index === 0}
			aria-label="Geser {item.senderName} naik satu posisi"
			title="Naik"
			class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-ink-brand/30 bg-canvas text-ink-primary transition-colors hover:border-ink-brand hover:text-ink-brand disabled:opacity-35"
		>
			<Icon name="arrow-up" size={18} />
		</button>
		<button
			type="button"
			onclick={() => onMoveDown(index)}
			disabled={disabled || index === total - 1}
			aria-label="Geser {item.senderName} turun satu posisi"
			title="Turun"
			class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-ink-brand/30 bg-canvas text-ink-primary transition-colors hover:border-ink-brand hover:text-ink-brand disabled:opacity-35"
		>
			<Icon name="arrow-down" size={18} />
		</button>
	</div>
</article>
