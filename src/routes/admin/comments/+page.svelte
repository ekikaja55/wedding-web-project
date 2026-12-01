<script lang="ts">
	/**
	 * /admin/comments — Guestbook Moderation, Filtering, Pagination & Custom Reordering
	 * Allows searching by sender name or message, pinning/moving comments (`order_index`),
	 * and deleting inappropriate entries.
	 */
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { SITE } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import { toast } from '#lib/stores/toast.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let searchInput = $state('');
	let didSyncQuery = $state(false);

	$effect(() => {
		if (!didSyncQuery) {
			searchInput = data.query;
			didSyncQuery = true;
		}
	});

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
</script>

<svelte:head>
	<title>Kehadiran &amp; Moderasi Ucapan / Admin {SITE.title}</title>
</svelte:head>

<div class="space-y-8">
	<!-- Page Header -->
	<div class="flex flex-col justify-between gap-4 border-b border-hairline pb-5 sm:flex-row sm:items-end">
		<div>
			<span class="font-mono-tabular text-xs font-medium tracking-[0.22em] text-ink-brand uppercase">
				03 / RSVP &amp; GUESTBOOK MODERATION
			</span>
			<h1 class="mt-1 font-display-title text-3xl font-semibold text-ink-primary">
				Daftar Kehadiran (RSVP) &amp; Ucapan Tamu
			</h1>
			<p class="mt-1 text-xs text-ink-secondary">
				Menampilkan seluruh konfirmasi kehadiran tamu (termasuk yang tidak menulis ucapan). Urutan ucapan di halaman publik diatur lewat <code class="font-mono-tabular">order_index</code>.
			</p>
		</div>

		<div class="flex flex-wrap items-center gap-2">
			<span class="border border-status-success/45 bg-status-success/10 px-3 py-1.5 font-mono-tabular text-xs font-semibold text-status-success">
				Hadir: {data.counts.hadir}
			</span>
			<span class="border border-ink-brand/40 bg-subtle/60 px-3 py-1.5 font-mono-tabular text-xs font-semibold text-ink-secondary">
				Tidak Hadir: {data.counts.tidakHadir}
			</span>
			<span class="border border-hairline bg-surface px-3.5 py-1.5 font-mono-tabular text-xs font-medium text-ink-primary">
				Total: {data.counts.all}
			</span>
		</div>
	</div>

	<!-- Attendance Filter Tabs + Search Bar -->
	<div class="space-y-3">
		<div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter status kehadiran">
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a href={buildFilterHref('all', 1)}
				data-testid="filter-attendance-all"
				class="inline-flex min-h-10 items-center gap-2 border px-4 py-2 font-mono-tabular text-xs font-semibold tracking-wider uppercase transition-colors {data.attendanceFilter ===
				'all'
					? 'border-ink-brand bg-ink-brand text-surface'
					: 'border-hairline bg-surface text-ink-primary hover:border-ink-brand'}"
			>
				<span>Semua ({data.counts.all})</span>
			</a>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a href={buildFilterHref('hadir', 1)}
				data-testid="filter-attendance-hadir"
				class="inline-flex min-h-10 items-center gap-2 border px-4 py-2 font-mono-tabular text-xs font-semibold tracking-wider uppercase transition-colors {data.attendanceFilter ===
				'hadir'
					? 'border-status-success bg-status-success text-surface'
					: 'border-hairline bg-surface text-status-success hover:border-status-success'}"
			>
				<span>Hadir ({data.counts.hadir})</span>
			</a>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a href={buildFilterHref('tidak_hadir', 1)}
				data-testid="filter-attendance-tidak-hadir"
				class="inline-flex min-h-10 items-center gap-2 border px-4 py-2 font-mono-tabular text-xs font-semibold tracking-wider uppercase transition-colors {data.attendanceFilter ===
				'tidak_hadir'
					? 'border-ink-brand bg-ink-brand text-surface'
					: 'border-hairline bg-surface text-ink-secondary hover:border-ink-brand'}"
			>
				<span>Tidak Hadir ({data.counts.tidakHadir})</span>
			</a>
		</div>

		<form method="GET" action={resolve('/admin/comments')} class="arch-card flex flex-col gap-3 p-4 sm:flex-row">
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
					placeholder="Cari berdasarkan nama tamu atau kata kunci ucapan..."
					data-testid="admin-comments-search-input"
					class="min-h-11 w-full border border-hairline bg-canvas/60 pr-4 pl-10 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-ink-brand focus:ring-1 focus:ring-ink-brand"
				/>
				<span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-secondary">
					<Icon name="search" size={17} />
				</span>
			</div>

			<div class="flex items-center gap-2">
				<button
					type="submit"
					class="inline-flex min-h-11 items-center justify-center gap-2 bg-ink-brand px-5 py-2 text-xs font-medium tracking-[0.16em] text-surface uppercase transition-colors hover:bg-ink-primary"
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
						class="inline-flex min-h-11 items-center justify-center border border-hairline bg-canvas px-4 py-2 text-xs font-medium tracking-[0.14em] text-ink-secondary uppercase hover:border-ink-primary hover:text-ink-primary"
					>
						Reset
					</a>
				{/if}
			</div>
		</form>
	</div>

	<!-- Comments List / Table -->
	{#if data.comments.length === 0}
		<div class="arch-card p-12 text-center">
			<p class="font-display-title text-xl font-semibold text-ink-primary">
				{data.query ? 'Tidak Ada Ucapan yang Cocok' : 'Belum Ada Ucapan Tamu'}
			</p>
			<p class="mt-1 text-xs text-ink-secondary">
				{data.query
					? `Tidak ditemukan ucapan dengan kata kunci "${data.query}".`
					: 'Ucapan yang dikirim tamu dari halaman publik akan muncul di sini.'}
			</p>
		</div>
	{:else}
		<div class="space-y-3" data-testid="admin-comments-list">
			{#each data.comments as item (item.id)}
				<article class="arch-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
					<div class="min-w-0 flex-1">
						<div class="flex flex-wrap items-center gap-2.5">
							<span
								class="border border-ink-brand/40 bg-subtle/60 px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-ink-primary"
								title="Nilai order_index (semakin kecil semakin di atas)"
							>
								Order #{item.orderIndex}
							</span>
							<span
								class="border px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold tracking-wider uppercase {item.attendance ===
								'tidak_hadir'
									? 'border-ink-brand/40 bg-subtle/65 text-ink-secondary'
									: 'border-status-success/45 bg-status-success/10 text-status-success'}"
							>
								{item.attendance === 'tidak_hadir' ? 'Tidak Hadir' : 'Hadir'}
							</span>
							<h2 class="font-display-title text-base font-semibold text-ink-primary">
								{item.senderName}
							</h2>
							<span class="font-mono-tabular text-xs text-ink-secondary">
								{formatDateTime(item.createdAt)}
							</span>
						</div>

						{#if item.message.trim().length > 0}
							<p class="mt-2 text-sm leading-relaxed whitespace-pre-line wrap-break-word text-ink-primary">
								{item.message}
							</p>
						{:else}
							<p class="mt-2 font-editorial-italic text-sm text-ink-secondary">
								Hanya konfirmasi kehadiran (tanpa pesan ucapan)
							</p>
						{/if}
					</div>

					<!-- Reorder & Delete Controls -->
					<div class="flex shrink-0 flex-wrap items-center gap-1.5 border-t border-hairline pt-3 sm:border-t-0 sm:pt-0">
						<!-- Pin to Top -->
						<form
							method="POST"
							action="?/reorder"
							use:enhance={() => {
								return async ({ result, update }) => {
									await update();
									if (result.type === 'success') {
										toast.success(`Ucapan "${item.senderName}" disematkan ke urutan teratas.`);
									}
								};
							}}
						>
							<input type="hidden" name="id" value={item.id} />
							<input type="hidden" name="direction" value="pin" />
							<button
								type="submit"
								title="Sematkan ke Paling Atas"
								aria-label="Sematkan ucapan {item.senderName} ke paling atas"
								class="inline-flex min-h-11 min-w-11 items-center justify-center border border-hairline bg-canvas px-2.5 text-ink-brand transition-colors hover:border-ink-brand hover:bg-ink-brand hover:text-surface"
							>
								<Icon name="pin" size={16} />
							</button>
						</form>

						<!-- Move Up (orderIndex - 1) -->
						<form
							method="POST"
							action="?/reorder"
							use:enhance={() => {
								return async ({ result, update }) => {
									await update();
									if (result.type === 'success') {
										toast.info(`Prioritas urutan "${item.senderName}" dinaikkan.`);
									}
								};
							}}
						>
							<input type="hidden" name="id" value={item.id} />
							<input type="hidden" name="direction" value="up" />
							<button
								type="submit"
								title="Naikkan Urutan (Order - 1)"
								aria-label="Naikkan urutan ucapan {item.senderName}"
								class="inline-flex min-h-11 min-w-11 items-center justify-center border border-hairline bg-canvas px-2.5 text-ink-primary transition-colors hover:border-ink-brand"
							>
								<Icon name="arrow-up" size={16} />
							</button>
						</form>

						<!-- Move Down (orderIndex + 1) -->
						<form
							method="POST"
							action="?/reorder"
							use:enhance={() => {
								return async ({ result, update }) => {
									await update();
									if (result.type === 'success') {
										toast.info(`Prioritas urutan "${item.senderName}" diturunkan.`);
									}
								};
							}}
						>
							<input type="hidden" name="id" value={item.id} />
							<input type="hidden" name="direction" value="down" />
							<button
								type="submit"
								title="Turunkan Urutan (Order + 1)"
								aria-label="Turunkan urutan ucapan {item.senderName}"
								class="inline-flex min-h-11 min-w-11 items-center justify-center border border-hairline bg-canvas px-2.5 text-ink-primary transition-colors hover:border-ink-brand"
							>
								<Icon name="arrow-down" size={16} />
							</button>
						</form>

						<!-- Delete Comment -->
						<form
							method="POST"
							action="?/delete"
							use:enhance={({ cancel }) => {
								if (
									typeof window !== 'undefined' &&
									!window.confirm(`Hapus ucapan dari "${item.senderName}"?`)
								) {
									cancel();
									return;
								}
								return async ({ result, update }) => {
									await update();
									if (result.type === 'success') {
										toast.success(`Ucapan dari "${item.senderName}" telah dihapus.`);
									} else {
										toast.error('Gagal menghapus ucapan.');
									}
								};
							}}
						>
							<input type="hidden" name="id" value={item.id} />
							<button
								type="submit"
								title="Hapus Ucapan"
								aria-label="Hapus ucapan dari {item.senderName}"
								data-testid="delete-comment-btn"
								class="inline-flex min-h-11 min-w-11 items-center justify-center border border-status-error/45 bg-surface px-2.5 text-status-error transition-colors hover:bg-status-error hover:text-surface"
							>
								<Icon name="trash" size={16} />
							</button>
						</form>
					</div>
				</article>
			{/each}
		</div>

		<!-- Pagination Bar -->
		{#if data.totalPages > 1}
			<nav
				aria-label="Paginasi daftar ucapan"
				class="flex items-center justify-between border-t border-hairline pt-5"
			>
				<span class="font-mono-tabular text-xs text-ink-secondary">
					Halaman {data.currentPage} dari {data.totalPages}
				</span>

				<div class="flex items-center gap-2">
					{#if data.currentPage > 1}
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a href={buildPageHref(data.currentPage - 1)}
							class="inline-flex min-h-11 items-center border border-hairline bg-surface px-4 py-2 font-mono-tabular text-xs font-medium tracking-wider text-ink-primary uppercase hover:border-ink-brand"
						>
							Sebelumnya
						</a>
					{/if}

					{#if data.currentPage < data.totalPages}
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a href={buildPageHref(data.currentPage + 1)}
							class="inline-flex min-h-11 items-center border border-hairline bg-surface px-4 py-2 font-mono-tabular text-xs font-medium tracking-wider text-ink-primary uppercase hover:border-ink-brand"
						>
							Berikutnya
						</a>
					{/if}
				</div>
			</nav>
		{/if}
	{/if}
</div>
