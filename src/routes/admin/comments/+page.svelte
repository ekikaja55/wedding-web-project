<script lang="ts">
	/**
	 * /admin/comments — Guestbook Moderation, Filtering, Pagination & Drag-and-Drop Reordering
	 * - Normal mode: filter by attendance, search, inspect global rank (#1, #2, ...), delete via ConfirmModal.
	 * - Reorder mode (`?mode=reorder`): full-list drag-and-drop powered by `@dnd-kit/svelte` with
	 *   explicit "Simpan Urutan" (atomic batch PostgreSQL update) and "Batal" controls.
	 */
	import type { ComponentProps } from 'svelte';
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { DragDropProvider } from '@dnd-kit/svelte';
	import { SITE } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import ConfirmModal from '#lib/components/ui/ConfirmModal.svelte';
	import SortableCommentRow from '#lib/components/admin/SortableCommentRow.svelte';
	import { toast } from '#lib/stores/toast.svelte.ts';
	import type { AdminCommentItem } from './+page.server.ts';
	import type { PageProps } from './$types';

	type DndProps = ComponentProps<typeof DragDropProvider>;

	let { data }: PageProps = $props();

	let searchInput = $state('');
	let didSyncQuery = $state(false);

	// Delete confirmation modal state
	let pendingDelete = $state<AdminCommentItem | null>(null);
	let isDeleting = $state(false);
	let deleteFormEl = $state<HTMLFormElement | null>(null);

	// Reorder mode draft state
	let draftItems = $state<AdminCommentItem[]>([]);
	let preDragSnapshot = $state<AdminCommentItem[]>([]);
	let isSavingOrder = $state(false);
	let saveOrderFormEl = $state<HTMLFormElement | null>(null);

	$effect(() => {
		if (!didSyncQuery) {
			searchInput = data.query;
			didSyncQuery = true;
		}
	});

	$effect(() => {
		if (data.isReorderMode) {
			draftItems = [...data.comments];
		}
	});

	const hasUnsavedOrder = $derived.by(() => {
		if (!data.isReorderMode || draftItems.length !== data.comments.length) return false;
		for (let i = 0; i < draftItems.length; i++) {
			if (draftItems[i].id !== data.comments[i].id) return true;
		}
		return false;
	});

	const serializedDraftIds = $derived(JSON.stringify(draftItems.map((item) => item.id)));

	function formatDateTime(iso: string): string {
		try {
			return new Intl.DateTimeFormat('id-ID', {
				day: '2-digit',
				month: 'short',
				year: 'numeric',
				hour: '2-digit',
				minute: '2-digit'
			}).format(new Date(iso));
		} catch {
			return '-';
		}
	}

	function buildFilterHref(
		attendance: 'all' | 'hadir' | 'tidak_hadir',
		pageNum = 1
	): string {
		const parts: string[] = [];
		if (data.query) parts.push(`q=${encodeURIComponent(data.query)}`);
		if (attendance !== 'all') parts.push(`attendance=${attendance}`);
		if (pageNum > 1) parts.push(`page=${pageNum}`);
		return parts.length > 0 ? `/admin/comments?${parts.join('&')}` : '/admin/comments';
	}

	function buildPageHref(pageNum: number): string {
		return buildFilterHref(data.attendanceFilter, pageNum);
	}

	function moveItem(fromIdx: number, toIdx: number) {
		if (
			fromIdx < 0 ||
			toIdx < 0 ||
			fromIdx >= draftItems.length ||
			toIdx >= draftItems.length ||
			fromIdx === toIdx
		) {
			return;
		}
		const next = [...draftItems];
		const [moved] = next.splice(fromIdx, 1);
		next.splice(toIdx, 0, moved);
		draftItems = next;
	}

	const handleDragStart: NonNullable<DndProps['onDragStart']> = () => {
		preDragSnapshot = [...draftItems];
	};

	const handleDragOver: NonNullable<DndProps['onDragOver']> = (event) => {
		const sourceId = event.operation.source?.id;
		const targetId = event.operation.target?.id;
		if (sourceId == null || targetId == null || sourceId === targetId) return;

		const fromIdx = draftItems.findIndex((item) => item.id === Number(sourceId));
		const toIdx = draftItems.findIndex((item) => item.id === Number(targetId));
		if (fromIdx !== -1 && toIdx !== -1 && fromIdx !== toIdx) {
			moveItem(fromIdx, toIdx);
		}
	};

	const handleDragEnd: NonNullable<DndProps['onDragEnd']> = (event) => {
		if (event.canceled && preDragSnapshot.length === draftItems.length) {
			draftItems = [...preDragSnapshot];
		}
	};

	function confirmDeleteComment() {
		deleteFormEl?.requestSubmit();
	}

	function submitSaveOrder() {
		if (!hasUnsavedOrder || isSavingOrder) return;
		saveOrderFormEl?.requestSubmit();
	}

	async function cancelReorderMode() {
		draftItems = [...data.comments];
		await goto(resolve('/admin/comments'));
	}
</script>

<svelte:head>
	<title>Kehadiran &amp; Ucapan Tamu / Admin {SITE.title}</title>
</svelte:head>

<div class="space-y-7">
	<!-- Page Header -->
	<div class="flex flex-col justify-between gap-4 border-b border-ink-brand/20 pb-5 lg:flex-row lg:items-end">
		<div>
			<span class="font-display text-xs font-semibold tracking-[0.22em] text-ink-brand uppercase">
				Moderasi &amp; Urutan Tamu
			</span>
			<h1 class="mt-1.5 font-editorial text-4xl leading-tight font-normal text-ink-primary italic sm:text-[2.65rem]">
				Kehadiran &amp; Ucapan Tamu
			</h1>
			<p class="mt-1.5 font-sans text-sm leading-relaxed text-ink-secondary">
				{#if data.isReorderMode}
					Seret kartu atau gunakan tombol panah untuk menyusun urutan tampilan ucapan di halaman publik.
				{:else}
					Pantau konfirmasi kehadiran, cari pesan tamu, atau atur urutan tampil ucapan di undangan.
				{/if}
			</p>
		</div>

		<div class="flex flex-wrap items-center gap-2.5">
			{#if !data.isReorderMode}
				<span class="rounded-full border border-status-success/45 bg-status-success/10 px-3.5 py-1.5 text-xs font-semibold text-status-success">
					Hadir: {data.counts.hadir}
				</span>
				<span class="rounded-full border border-ink-brand/35 bg-subtle/60 px-3.5 py-1.5 text-xs font-semibold text-ink-secondary">
					Tidak Hadir: {data.counts.tidakHadir}
				</span>
				<span class="rounded-full border border-ink-brand/25 bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink-primary">
					Total: {data.counts.all}
				</span>

				{#if data.counts.all > 1}
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a href="/admin/comments?mode=reorder"
						data-testid="enter-reorder-mode-btn"
						class="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink-brand px-5 py-2 text-sm font-semibold text-surface transition-colors hover:bg-ink-primary"
					>
						<Icon name="grip" size={17} />
						<span>Atur Urutan</span>
					</a>
				{/if}
			{/if}
		</div>
	</div>

	{#if data.isReorderMode}
		<!-- Sticky Reorder Control Bar -->
		<div
			data-testid="reorder-mode-toolbar"
			class="sticky top-16 z-20 flex flex-col justify-between gap-3 rounded-2xl border border-ink-brand/40 bg-surface/95 p-4 shadow-sm backdrop-blur-xs sm:flex-row sm:items-center lg:top-4"
		>
			<div class="text-sm text-ink-primary">
				<p class="font-semibold text-ink-brand">
					Mode Atur Urutan ({draftItems.length} entri)
				</p>
				<p class="mt-0.5 text-xs text-ink-secondary">
					{#if hasUnsavedOrder}
						Ada perubahan urutan yang belum disimpan.
					{:else}
						Perubahan baru diterapkan ke halaman publik setelah Anda menekan Simpan Urutan.
					{/if}
				</p>
			</div>

			<div class="flex flex-wrap items-center gap-2.5">
				<button
					type="button"
					onclick={cancelReorderMode}
					disabled={isSavingOrder}
					data-testid="cancel-reorder-btn"
					class="inline-flex min-h-11 items-center justify-center rounded-full border border-ink-brand/45 bg-canvas px-5 py-2 text-sm font-semibold text-ink-primary transition-colors hover:border-ink-brand hover:text-ink-brand disabled:opacity-50"
				>
					Batal
				</button>

				<button
					type="button"
					onclick={submitSaveOrder}
					disabled={!hasUnsavedOrder || isSavingOrder}
					data-testid="save-order-btn"
					class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ink-brand px-6 py-2 text-sm font-semibold text-surface transition-colors hover:bg-ink-primary disabled:cursor-not-allowed disabled:bg-ink-secondary/45 disabled:text-surface/85"
				>
					<Icon name="check" size={16} />
					<span>{isSavingOrder ? 'Menyimpan...' : 'Simpan Urutan'}</span>
				</button>
			</div>
		</div>

		<form
			bind:this={saveOrderFormEl}
			method="POST"
			action="?/saveOrder"
			class="hidden"
			use:enhance={() => {
				isSavingOrder = true;
				return async ({ result }) => {
					isSavingOrder = false;
					if (result.type === 'success') {
						toast.success('Urutan ucapan berhasil disimpan.');
						await goto(resolve('/admin/comments'), { invalidateAll: true });
					} else {
						toast.error('Gagal menyimpan urutan ucapan. Silakan coba lagi.');
					}
				};
			}}
		>
			<input type="hidden" name="orderedIds" value={serializedDraftIds} />
		</form>

		<!-- Draggable List -->
		{#if draftItems.length === 0}
			<div class="rounded-2xl border border-ink-brand/25 bg-surface p-12 text-center">
				<p class="font-editorial text-2xl font-medium text-ink-primary italic">
					Belum Ada Ucapan untuk Diurutkan
				</p>
			</div>
		{:else}
			<DragDropProvider
				onDragStart={handleDragStart}
				onDragOver={handleDragOver}
				onDragEnd={handleDragEnd}
			>
				<div class="space-y-3" data-testid="reorder-comments-list">
					{#each draftItems as item, idx (item.id)}
						<SortableCommentRow
							{item}
							index={idx}
							total={draftItems.length}
							disabled={isSavingOrder}
							{formatDateTime}
							onMoveUp={(i: number) => moveItem(i, i - 1)}
							onMoveDown={(i: number) => moveItem(i, i + 1)}
						/>
					{/each}
				</div>
			</DragDropProvider>
		{/if}
	{:else}
		<!-- Normal Mode: Attendance Filter Tabs + Search Bar -->
		<div class="space-y-3.5">
			<div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter status kehadiran">
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a href={buildFilterHref('all', 1)}
					data-testid="filter-attendance-all"
					class="inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors {data.attendanceFilter ===
					'all'
						? 'border-ink-brand bg-ink-brand text-surface'
						: 'border-ink-brand/30 bg-surface text-ink-primary hover:border-ink-brand'}"
				>
					<span>Semua ({data.counts.all})</span>
				</a>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a href={buildFilterHref('hadir', 1)}
					data-testid="filter-attendance-hadir"
					class="inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors {data.attendanceFilter ===
					'hadir'
						? 'border-status-success bg-status-success text-surface'
						: 'border-ink-brand/30 bg-surface text-status-success hover:border-status-success'}"
				>
					<span>Hadir ({data.counts.hadir})</span>
				</a>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a href={buildFilterHref('tidak_hadir', 1)}
					data-testid="filter-attendance-tidak-hadir"
					class="inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors {data.attendanceFilter ===
					'tidak_hadir'
						? 'border-ink-brand bg-ink-brand text-surface'
						: 'border-ink-brand/30 bg-surface text-ink-secondary hover:border-ink-brand'}"
				>
					<span>Tidak Hadir ({data.counts.tidakHadir})</span>
				</a>
			</div>

			<form
				method="GET"
				action={resolve('/admin/comments')}
				class="flex flex-col gap-3 rounded-2xl border border-ink-brand/25 bg-surface p-4 sm:flex-row"
			>
				{#if data.attendanceFilter !== 'all'}
					<input type="hidden" name="attendance" value={data.attendanceFilter} />
				{/if}
				<div class="relative flex-1">
					<label for="comment-search-input" class="sr-only">Cari nama tamu atau isi ucapan</label>
					<input
						id="comment-search-input"
						name="q"
						type="search"
						bind:value={searchInput}
						placeholder="Cari berdasarkan nama tamu atau isi ucapan..."
						data-testid="admin-comments-search-input"
						class="min-h-12 w-full rounded-full border border-ink-brand/35 bg-canvas/65 pr-5 pl-11 text-base text-ink-primary placeholder:text-ink-secondary/85 focus:border-ink-brand focus:ring-1 focus:ring-ink-brand"
					/>
					<span class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-secondary">
						<Icon name="search" size={18} />
					</span>
				</div>

				<div class="flex items-center gap-2">
					<button
						type="submit"
						class="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink-brand px-6 py-2 text-sm font-semibold text-surface transition-colors hover:bg-ink-primary"
					>
						<Icon name="search" size={16} />
						<span>Cari</span>
					</button>

					{#if data.query || data.attendanceFilter !== 'all'}
						<a
							href={resolve('/admin/comments')}
							onclick={() => {
								searchInput = '';
							}}
							class="inline-flex min-h-12 items-center justify-center rounded-full border border-ink-brand/35 bg-canvas px-5 py-2 text-sm font-semibold text-ink-secondary transition-colors hover:border-ink-brand hover:text-ink-primary"
						>
							Reset
						</a>
					{/if}
				</div>
			</form>
		</div>

		<!-- Comments List -->
		{#if data.comments.length === 0}
			<div class="rounded-2xl border border-ink-brand/25 bg-surface p-12 text-center">
				<p class="font-editorial text-2xl font-medium text-ink-primary italic">
					{data.query ? 'Tidak Ada Ucapan yang Cocok' : 'Belum Ada Ucapan Tamu'}
				</p>
				<p class="mt-2 text-sm text-ink-secondary">
					{data.query
						? `Tidak ditemukan ucapan dengan kata kunci "${data.query}".`
						: 'Ucapan yang dikirim tamu dari halaman publik akan muncul di sini.'}
				</p>
			</div>
		{:else}
			<div class="space-y-3" data-testid="admin-comments-list">
				{#each data.comments as item (item.id)}
					<article class="flex flex-col justify-between gap-4 rounded-2xl border border-ink-brand/25 bg-surface p-5 sm:flex-row sm:items-center">
						<div class="min-w-0 flex-1">
							<div class="flex flex-wrap items-center gap-2.5">
								<span
									class="rounded-full border border-ink-brand/35 bg-subtle/60 px-3 py-0.5 font-mono-tabular text-xs font-semibold text-ink-primary"
									title="Posisi urutan tampilan saat ini"
								>
									Urutan #{item.position}
								</span>
								<span
									class="rounded-full border px-2.5 py-0.5 text-xs font-semibold {item.attendance ===
									'tidak_hadir'
										? 'border-ink-brand/35 bg-subtle/60 text-ink-secondary'
										: 'border-status-success/45 bg-status-success/10 text-status-success'}"
								>
									{item.attendance === 'tidak_hadir' ? 'Tidak Hadir' : 'Hadir'}
								</span>
								<h2 class="text-base font-semibold text-ink-primary">
									{item.senderName}
								</h2>
								<span class="font-mono-tabular text-xs font-medium text-ink-secondary">
									{formatDateTime(item.createdAt)}
								</span>
							</div>

							{#if item.message.trim().length > 0}
								<p class="mt-2.5 text-[0.9375rem] leading-relaxed whitespace-pre-line wrap-break-word text-ink-primary">
									{item.message}
								</p>
							{:else}
								<p class="mt-2.5 text-sm text-ink-secondary">
									Hanya konfirmasi kehadiran (tanpa pesan ucapan)
								</p>
							{/if}
						</div>

						<!-- Delete Action -->
						<div class="flex shrink-0 items-center justify-end border-t border-ink-brand/15 pt-3 sm:border-t-0 sm:pt-0">
							<button
								type="button"
								onclick={() => (pendingDelete = item)}
								title="Hapus Ucapan"
								aria-label="Hapus ucapan dari {item.senderName}"
								data-testid="delete-comment-btn"
								class="inline-flex min-h-11 items-center gap-2 rounded-full border border-status-error/50 bg-surface px-4 py-2 text-xs font-semibold text-status-error transition-colors hover:bg-status-error hover:text-surface"
							>
								<Icon name="trash" size={15} />
								<span>Hapus</span>
							</button>
						</div>
					</article>
				{/each}
			</div>

			<!-- Pagination Bar -->
			{#if data.totalPages > 1}
				<nav
					aria-label="Paginasi daftar ucapan"
					class="flex items-center justify-between border-t border-ink-brand/20 pt-5"
				>
					<span class="font-mono-tabular text-sm font-medium text-ink-secondary">
						Halaman {data.currentPage} dari {data.totalPages}
					</span>

					<div class="flex items-center gap-2">
						{#if data.currentPage > 1}
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
							<a href={buildPageHref(data.currentPage - 1)}
								class="inline-flex min-h-11 items-center rounded-full border border-ink-brand/35 bg-surface px-5 py-2 text-sm font-semibold text-ink-primary transition-colors hover:border-ink-brand hover:text-ink-brand"
							>
								Sebelumnya
							</a>
						{/if}

						{#if data.currentPage < data.totalPages}
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
							<a href={buildPageHref(data.currentPage + 1)}
								class="inline-flex min-h-11 items-center rounded-full border border-ink-brand/35 bg-surface px-5 py-2 text-sm font-semibold text-ink-primary transition-colors hover:border-ink-brand hover:text-ink-brand"
							>
								Berikutnya
							</a>
						{/if}
					</div>
				</nav>
			{/if}
		{/if}
	{/if}
</div>

<!-- Hidden Delete Form -->
<form
	bind:this={deleteFormEl}
	method="POST"
	action="?/delete"
	class="hidden"
	use:enhance={() => {
		const targetName = pendingDelete?.senderName ?? 'tamu';
		isDeleting = true;
		return async ({ result, update }) => {
			isDeleting = false;
			pendingDelete = null;
			await update();
			if (result.type === 'success') {
				toast.success(`Ucapan dari "${targetName}" telah dihapus.`);
			} else {
				toast.error('Gagal menghapus ucapan.');
			}
		};
	}}
>
	<input type="hidden" name="id" value={pendingDelete?.id ?? ''} />
</form>

<!-- Custom Delete Comment Confirmation Modal -->
<ConfirmModal
	open={pendingDelete !== null}
	eyebrow="Hapus Data"
	title="Hapus Ucapan Tamu?"
	description={pendingDelete
		? `Anda yakin ingin menghapus data konfirmasi dan ucapan dari "${pendingDelete.senderName}"?`
		: ''}
	details={pendingDelete && pendingDelete.message.trim().length > 0
		? [`Isi ucapan: "${pendingDelete.message.slice(0, 140)}${pendingDelete.message.length > 140 ? '...' : ''}"`, 'Data yang dihapus tidak dapat dikembalikan']
		: ['Konfirmasi kehadiran ini akan dihapus permanen dan tidak dapat dikembalikan']}
	confirmLabel="Ya, Hapus"
	cancelLabel="Batal"
	tone="danger"
	busy={isDeleting}
	onConfirm={confirmDeleteComment}
	onCancel={() => (pendingDelete = null)}
/>
