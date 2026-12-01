<script lang="ts">
	/**
	 * /admin/overview — General Overview & Production Visit Analytics
	 * Explicitly displays whether visit recording is paused in development mode (`dev === true`)
	 * or active in hosted production (`!dev`).
	 */
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { SITE } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import { toast } from '#lib/stores/toast.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let isResetting = $state(false);

	function formatDateTime(ts: number | string): string {
		try {
			const date = typeof ts === 'number' ? new Date(ts) : new Date(ts);
			return new Intl.DateTimeFormat('id-ID', {
				day: '2-digit',
				month: 'short',
				year: 'numeric',
				hour: '2-digit',
				minute: '2-digit'
			}).format(date);
		} catch {
			return '-';
		}
	}
</script>

<svelte:head>
	<title>Overview &amp; Analytics / Admin {SITE.title}</title>
</svelte:head>

<div class="space-y-8">
	<!-- Page Header -->
	<div class="flex flex-col justify-between gap-4 border-b border-hairline pb-5 sm:flex-row sm:items-end">
		<div>
			<span class="font-mono-tabular text-xs font-medium tracking-[0.22em] text-ink-brand uppercase">
				01 / OVERVIEW &amp; ANALYTICS
			</span>
			<h1 class="mt-1 font-display-title text-3xl font-semibold text-ink-primary">
				Ringkasan Undangan &amp; Kunjungan
			</h1>
		</div>

		<div class="flex flex-wrap items-center gap-2">
			<span
				data-testid="analytics-mode-badge"
				class="inline-flex items-center gap-2 border px-3 py-1.5 font-mono-tabular text-xs font-medium tracking-wider uppercase {data.isDevMode
					? 'border-accent-cinnamon bg-subtle/60 text-ink-primary'
					: 'border-status-success bg-surface text-status-success'}"
			>
				<span
					class="h-2 w-2 {data.isDevMode ? 'bg-accent-cinnamon' : 'bg-status-success'}"
					aria-hidden="true"
				></span>
				<span>
					{data.isDevMode
						? 'Mode Dev: Tracking Kunjungan Nonaktif'
						: 'Production: Tracking Kunjungan Aktif'}
				</span>
			</span>

			<form
				method="POST"
				action="?/resetVisits"
				use:enhance={({ cancel }) => {
					if (
						!window.confirm(
							'Reset seluruh statistik kunjungan (Total Kunjungan, Pengunjung Unik, dan Riwayat Kunjungan Tamu) menjadi 0?'
						)
					) {
						cancel();
						return;
					}
					isResetting = true;
					return async ({ result, update }) => {
						isResetting = false;
						if (result.type === 'success') {
							toast.success('Statistik kunjungan berhasil di-reset ke 0.');
						} else {
							toast.error('Gagal mereset statistik kunjungan.');
						}
						await update();
					};
				}}
			>
				<button
					type="submit"
					disabled={isResetting}
					data-testid="reset-visit-stats-btn"
					class="inline-flex min-h-9 items-center gap-1.5 border border-status-error/55 bg-surface px-3 py-1.5 font-mono-tabular text-xs font-medium tracking-wider text-status-error uppercase transition-colors hover:bg-status-error hover:text-surface disabled:cursor-not-allowed disabled:opacity-50"
				>
					<Icon name="trash" size={14} />
					<span>{isResetting ? 'Mereset...' : 'Reset Kunjungan'}</span>
				</button>
			</form>
		</div>
	</div>

	{#if data.isDevMode}
		<div class="border border-accent-cinnamon/60 bg-subtle/40 px-4 py-3 text-xs leading-relaxed text-ink-primary">
			<strong>Catatan Mode Development:</strong> Pencatatan kunjungan halaman ke Upstash Redis sengaja
			dimatikan selama pengembangan lokal (<code class="font-mono-tabular">dev === true</code>) agar
			refresh halaman saat koding tidak mengotori statistik tamu. Tracking akan otomatis aktif begitu
			aplikasi di-host di production.
		</div>
	{/if}

	<!-- 4 Key Metric Cards (Visits, Unique, Hadir, Tidak Hadir) -->
	<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
		<div class="arch-card p-5 sm:p-6">
			<div class="flex items-center justify-between text-ink-secondary">
				<span class="font-mono-tabular text-xs tracking-[0.18em] uppercase">Total Kunjungan</span>
				<Icon name="home" size={18} class="text-ink-brand" />
			</div>
			<p
				data-testid="metric-total-visits"
				class="mt-3 font-mono-tabular text-4xl font-semibold text-ink-primary"
			>
				{data.visitStats.total}
			</p>
			<p class="mt-1 text-xs text-ink-secondary">
				Akumulasi pembukaan halaman di production
			</p>
		</div>

		<div class="arch-card p-5 sm:p-6">
			<div class="flex items-center justify-between text-ink-secondary">
				<span class="font-mono-tabular text-xs tracking-[0.18em] uppercase">Pengunjung Unik</span>
				<Icon name="shield" size={18} class="text-ink-brand" />
			</div>
			<p
				data-testid="metric-unique-visitors"
				class="mt-3 font-mono-tabular text-4xl font-semibold text-ink-primary"
			>
				{data.visitStats.unique}
			</p>
			<p class="mt-1 text-xs text-ink-secondary">
				Estimasi HyperLogLog IP unik
			</p>
		</div>

		<div class="arch-card border-status-success/45 p-5 sm:p-6">
			<div class="flex items-center justify-between text-status-success">
				<span class="font-mono-tabular text-xs font-semibold tracking-[0.18em] uppercase">
					Konfirmasi Hadir
				</span>
				<Icon name="check" size={18} class="text-status-success" />
			</div>
			<p
				data-testid="metric-total-hadir"
				class="mt-3 font-mono-tabular text-4xl font-semibold text-status-success"
			>
				{data.totalHadir}
			</p>
			<p class="mt-1 text-xs text-ink-secondary">
				Tamu memilih &ldquo;Ya, Insyaallah Hadir&rdquo;
			</p>
		</div>

		<div class="arch-card p-5 sm:p-6">
			<div class="flex items-center justify-between text-ink-secondary">
				<span class="font-mono-tabular text-xs tracking-[0.18em] uppercase">
					Tidak Hadir / Total RSVP
				</span>
				<Icon name="chat" size={18} class="text-ink-brand" />
			</div>
			<div class="mt-3 flex items-baseline gap-2.5">
				<p
					data-testid="metric-total-tidak-hadir"
					class="font-mono-tabular text-4xl font-semibold text-ink-primary"
				>
					{data.totalTidakHadir}
				</p>
				<span
					data-testid="metric-total-comments"
					class="font-mono-tabular text-xs text-ink-secondary"
				>
					/ {data.totalComments} Total Konfirmasi
				</span>
			</div>
			<p class="mt-1 text-xs text-ink-secondary">
				Tamu berhalangan hadir dari total RSVP
			</p>
		</div>
	</div>

	<!-- Two-Column Detail Panels: Recent Visits & Latest Comments -->
	<div class="grid grid-cols-1 gap-8 lg:grid-cols-12">
		<!-- Recent Guest Link Opens (6 Cols) -->
		<section class="arch-card flex flex-col justify-between p-6 lg:col-span-6">
			<div>
				<div class="flex items-center justify-between border-b border-hairline pb-3">
					<h2 class="font-display-title text-xl font-semibold text-ink-primary">
						Riwayat Kunjungan Tamu Terbaru
					</h2>
					<span class="font-mono-tabular text-xs text-ink-secondary">
						Maks 50 Terakhir
					</span>
				</div>

				{#if data.visitStats.recent.length === 0}
					<div class="py-10 text-center text-xs text-ink-secondary">
						Belum ada riwayat kunjungan production yang tercatat.
					</div>
				{:else}
					<div class="mt-4 max-h-80 overflow-y-auto">
						<table class="w-full text-left text-xs">
							<thead class="border-b border-hairline font-mono-tabular text-[11px] text-ink-secondary uppercase">
								<tr>
									<th class="py-2 pr-3">Nama Tamu (?to=)</th>
									<th class="py-2 text-right">Waktu Buka</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-hairline">
								{#each data.visitStats.recent as visit, idx (idx)}
									<tr>
										<td class="py-2.5 pr-3 font-medium text-ink-primary">
											{visit.guest ?? 'Tamu Umum (Tanpa ?to=)'}
										</td>
										<td class="py-2.5 text-right font-mono-tabular text-ink-secondary">
											{formatDateTime(visit.at)}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			</div>

			<div class="mt-6 border-t border-hairline pt-4">
				<a
					href={resolve('/admin/link')}
					class="inline-flex min-h-11 items-center gap-2 font-mono-tabular text-xs font-medium tracking-[0.16em] text-accent-cinnamon-text uppercase hover:text-ink-primary"
				>
					<span>Buat Link Undangan Baru</span>
					<Icon name="arrow-right" size={15} />
				</a>
			</div>
		</section>

		<!-- Latest 5 Guest Wishes & RSVPs (6 Cols) -->
		<section class="arch-card flex flex-col justify-between p-6 lg:col-span-6">
			<div>
				<div class="flex items-center justify-between border-b border-hairline pb-3">
					<h2 class="font-display-title text-xl font-semibold text-ink-primary">
						Konfirmasi Kehadiran &amp; Ucapan Terbaru
					</h2>
					<span class="font-mono-tabular text-xs text-ink-secondary">
						5 Terakhir
					</span>
				</div>

				{#if data.latestComments.length === 0}
					<div class="py-10 text-center text-xs text-ink-secondary">
						Belum ada konfirmasi kehadiran atau ucapan yang masuk.
					</div>
				{:else}
					<ul class="mt-4 divide-y divide-hairline">
						{#each data.latestComments as item (item.id)}
							<li class="py-3">
								<div class="flex flex-wrap items-center justify-between gap-2">
									<div class="flex items-center gap-2">
										<span class="font-display-title text-sm font-semibold text-ink-primary">
											{item.senderName}
										</span>
										<span
											class="border px-2 py-0.5 font-mono-tabular text-[10px] font-semibold tracking-wider uppercase {item.attendance ===
											'tidak_hadir'
												? 'border-ink-brand/40 bg-subtle/60 text-ink-secondary'
												: 'border-status-success/45 bg-status-success/10 text-status-success'}"
										>
											{item.attendance === 'tidak_hadir' ? 'Tidak Hadir' : 'Hadir'}
										</span>
									</div>
									<span class="font-mono-tabular text-[11px] text-ink-secondary">
										{formatDateTime(item.createdAt)}
									</span>
								</div>
								{#if item.message.trim().length > 0}
									<p class="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
										{item.message}
									</p>
								{:else}
									<p class="mt-1 font-editorial-italic text-xs text-ink-secondary/80">
										Hanya konfirmasi kehadiran (tanpa pesan ucapan)
									</p>
								{/if}
							</li>
						{/each}
					</ul>
				{/if}
			</div>

			<div class="mt-6 border-t border-hairline pt-4">
				<a
					href={resolve('/admin/comments')}
					class="inline-flex min-h-11 items-center gap-2 font-mono-tabular text-xs font-medium tracking-[0.16em] text-accent-cinnamon-text uppercase hover:text-ink-primary"
				>
					<span>Kelola Semua Kehadiran &amp; Ucapan</span>
					<Icon name="arrow-right" size={15} />
				</a>
			</div>
		</section>
	</div>
</div>
