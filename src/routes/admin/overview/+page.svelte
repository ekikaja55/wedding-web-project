<script lang="ts">
	/**
	 * /admin/overview — General Overview, Visit Analytics & Site Controls
	 * Features clear visit tracking info, custom confirmation modals for Reset & Maintenance Mode,
	 * and human-friendly recent guest visit & RSVP tables.
	 */
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { SITE } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import ConfirmModal from '#lib/components/ui/ConfirmModal.svelte';
	import { toast } from '#lib/stores/toast.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let isResetting = $state(false);
	let isResetModalOpen = $state(false);
	let resetFormEl = $state<HTMLFormElement | null>(null);

	let isTogglingMaintenance = $state(false);
	let isMaintenanceModalOpen = $state(false);
	let maintenanceFormEl = $state<HTMLFormElement | null>(null);

	const maintenanceActive = $derived(data.maintenance.enabled);

	function formatDateTime(ts: number | string | null): string {
		if (!ts) return '-';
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

	function confirmResetVisits() {
		resetFormEl?.requestSubmit();
	}

	function confirmToggleMaintenance() {
		maintenanceFormEl?.requestSubmit();
	}
</script>

<svelte:head>
	<title>Ringkasan &amp; Kunjungan / Admin {SITE.title}</title>
</svelte:head>

<div class="space-y-8">
	<!-- Page Header -->
	<div class="border-b border-ink-brand/20 pb-5">
		<span class="font-display text-xs font-semibold tracking-[0.22em] text-ink-brand uppercase">
			Ringkasan &amp; Kontrol Situs
		</span>
		<h1 class="mt-1.5 font-editorial text-4xl leading-tight font-normal text-ink-primary italic sm:text-[2.65rem]">
			Ringkasan Undangan
		</h1>
		<p class="mt-1.5 font-sans text-sm text-ink-secondary">
			Pantau jumlah kunjungan tamu, konfirmasi kehadiran, dan kontrol akses publik situs undangan.
		</p>
	</div>

	<!-- 4 Key Metric Cards -->
	<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
		<div class="rounded-2xl border border-ink-brand/25 bg-surface p-6">
			<div class="flex items-center justify-between text-ink-secondary">
				<span class="text-xs font-semibold tracking-[0.12em] uppercase">Total Kunjungan</span>
				<Icon name="home" size={18} class="text-ink-brand" />
			</div>
			<p
				data-testid="metric-total-visits"
				class="mt-3 font-mono-tabular text-4xl font-semibold text-ink-primary"
			>
				{data.visitStats.total}
			</p>
			<p class="mt-1.5 text-sm text-ink-secondary">
				Total pembukaan halaman undangan
			</p>
		</div>

		<div class="rounded-2xl border border-ink-brand/25 bg-surface p-6">
			<div class="flex items-center justify-between text-ink-secondary">
				<span class="text-xs font-semibold tracking-[0.12em] uppercase">Pengunjung Unik</span>
				<Icon name="shield" size={18} class="text-ink-brand" />
			</div>
			<p
				data-testid="metric-unique-visitors"
				class="mt-3 font-mono-tabular text-4xl font-semibold text-ink-primary"
			>
				{data.visitStats.unique}
			</p>
			<p class="mt-1.5 text-sm text-ink-secondary">
				Perkiraan perangkat berbeda
			</p>
		</div>

		<div class="rounded-2xl border border-status-success/45 bg-surface p-6">
			<div class="flex items-center justify-between text-status-success">
				<span class="text-xs font-semibold tracking-[0.12em] uppercase">Konfirmasi Hadir</span>
				<Icon name="check" size={18} class="text-status-success" />
			</div>
			<p
				data-testid="metric-total-hadir"
				class="mt-3 font-mono-tabular text-4xl font-semibold text-status-success"
			>
				{data.totalHadir}
			</p>
			<p class="mt-1.5 text-sm text-ink-secondary">
				Tamu memilih &ldquo;Ya, Insyaallah Hadir&rdquo;
			</p>
		</div>

		<div class="rounded-2xl border border-ink-brand/25 bg-surface p-6">
			<div class="flex items-center justify-between text-ink-secondary">
				<span class="text-xs font-semibold tracking-[0.12em] uppercase">Tidak Hadir / Total</span>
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
					class="font-mono-tabular text-sm font-medium text-ink-secondary"
				>
					/ {data.totalComments} RSVP
				</span>
			</div>
			<p class="mt-1.5 text-sm text-ink-secondary">
				Berhalangan hadir dari total konfirmasi
			</p>
		</div>
	</div>

	<!-- Site Control Cards: Visit Tracking & Maintenance Mode -->
	<div class="grid grid-cols-1 gap-5 xl:grid-cols-2">
		<!-- Card 1: Visit Tracking Status & Reset -->
		<section class="flex flex-col justify-between rounded-2xl border border-ink-brand/25 bg-surface p-6">
			<div>
				<div class="flex flex-wrap items-center justify-between gap-2">
					<h2 class="font-editorial text-2xl font-medium text-ink-primary italic">
						Pencatatan Kunjungan
					</h2>
					<span
						data-testid="analytics-mode-badge"
						class="inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold {data.isDevMode
							? 'border-accent-cinnamon bg-subtle/60 text-ink-primary'
							: 'border-status-success/45 bg-status-success/10 text-status-success'}"
					>
						<span
							class="size-2 rounded-full {data.isDevMode ? 'bg-accent-cinnamon' : 'bg-status-success'}"
							aria-hidden="true"
						></span>
						<span>
							{data.isDevMode
								? 'Mode Uji Lokal: Pencatatan Dijeda'
								: 'Pencatatan Kunjungan: Aktif'}
						</span>
					</span>
				</div>

				<p class="mt-3 text-sm leading-relaxed text-ink-secondary">
					{#if data.isDevMode}
						Selama pengujian lokal, pembukaan halaman sengaja tidak dihitung agar data tamu tetap bersih. Pencatatan aktif otomatis di situs live.
					{:else}
						Setiap kali tamu membuka tautan undangan di situs live, kunjungan otomatis tercatat di sini. Gunakan tombol <strong class="font-semibold text-ink-primary">Reset Kunjungan</strong> bila ingin mengosongkan data uji coba sebelum undangan disebarkan.
					{/if}
				</p>
			</div>

			<div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink-brand/15 pt-4">
				<span class="text-xs font-medium text-ink-secondary">
					Reset hanya menghapus angka kunjungan, ucapan tamu tetap aman.
				</span>

				<button
					type="button"
					onclick={() => (isResetModalOpen = true)}
					disabled={isResetting}
					data-testid="reset-visit-stats-btn"
					class="inline-flex min-h-11 items-center gap-2 rounded-full border border-status-error/55 bg-surface px-4 py-2 text-xs font-semibold text-status-error transition-colors hover:bg-status-error hover:text-surface disabled:opacity-50"
				>
					<Icon name="trash" size={15} />
					<span>{isResetting ? 'Mereset...' : 'Reset Kunjungan'}</span>
				</button>
			</div>

			<form
				bind:this={resetFormEl}
				method="POST"
				action="?/resetVisits"
				class="hidden"
				use:enhance={() => {
					isResetting = true;
					return async ({ result, update }) => {
						isResetting = false;
						isResetModalOpen = false;
						if (result.type === 'success') {
							toast.success('Statistik kunjungan berhasil di-reset ke 0.');
						} else {
							toast.error('Gagal mereset statistik kunjungan.');
						}
						await update();
					};
				}}
			></form>
		</section>

		<!-- Card 2: Maintenance Mode Control -->
		<section
			class="flex flex-col justify-between rounded-2xl border p-6 {maintenanceActive
				? 'border-status-error/55 bg-subtle/40'
				: 'border-ink-brand/25 bg-surface'}"
		>
			<div>
				<div class="flex flex-wrap items-center justify-between gap-2">
					<h2 class="font-editorial text-2xl font-medium text-ink-primary italic">
						Mode Pemeliharaan
					</h2>
					<span
						data-testid="maintenance-mode-badge"
						class="inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold {maintenanceActive
							? 'border-status-error/55 bg-status-error/10 text-status-error'
							: 'border-ink-brand/30 bg-canvas text-ink-secondary'}"
					>
						<span
							class="size-2 rounded-full {maintenanceActive ? 'bg-status-error' : 'bg-ink-secondary/60'}"
							aria-hidden="true"
						></span>
						<span>{maintenanceActive ? 'Aktif (Publik Ditutup)' : 'Nonaktif (Publik Terbuka)'}</span>
					</span>
				</div>

				<p class="mt-3 text-sm leading-relaxed text-ink-secondary">
					Jika diaktifkan, tamu publik sementara akan diarahkan ke halaman penyesuaian, sedangkan Anda sebagai admin tetap dapat membuka dan meninjau halaman undangan seperti biasa.
				</p>

				{#if maintenanceActive && data.maintenance.updatedAt}
					<p class="mt-2 text-xs font-semibold text-status-error">
						Diaktifkan sejak {formatDateTime(data.maintenance.updatedAt)}.
					</p>
				{/if}
			</div>

			<div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink-brand/15 pt-4">
				<span class="text-xs font-medium text-ink-secondary">
					{maintenanceActive
						? 'Matikan segera setelah penyesuaian undangan selesai.'
						: 'Halaman login dan dashboard admin tetap dapat diakses.'}
				</span>

				<button
					type="button"
					onclick={() => (isMaintenanceModalOpen = true)}
					disabled={isTogglingMaintenance}
					data-testid="toggle-maintenance-btn"
					class="inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-colors disabled:opacity-50 {maintenanceActive
						? 'bg-status-success text-surface hover:bg-ink-primary'
						: 'border border-ink-brand bg-surface text-ink-brand hover:bg-ink-brand hover:text-surface'}"
				>
					<Icon name="shield" size={15} />
					<span>
						{#if isTogglingMaintenance}
							Menyimpan...
						{:else if maintenanceActive}
							Matikan Mode Pemeliharaan
						{:else}
							Aktifkan Mode Pemeliharaan
						{/if}
					</span>
				</button>
			</div>

			<form
				bind:this={maintenanceFormEl}
				method="POST"
				action="?/toggleMaintenance"
				class="hidden"
				use:enhance={() => {
					isTogglingMaintenance = true;
					const nextState = !maintenanceActive;
					return async ({ result, update }) => {
						isTogglingMaintenance = false;
						isMaintenanceModalOpen = false;
						if (result.type === 'success') {
							toast.success(
								nextState
									? 'Mode Pemeliharaan diaktifkan. Tamu publik sementara melihat halaman penyesuaian.'
									: 'Mode Pemeliharaan dimatikan. Halaman undangan kembali terbuka untuk publik.'
							);
						} else {
							toast.error('Gagal memperbarui status Mode Pemeliharaan.');
						}
						await update();
					};
				}}
			>
				<input type="hidden" name="enabled" value={maintenanceActive ? 'false' : 'true'} />
			</form>
		</section>
	</div>

	<!-- Two-Column Detail Panels: Recent Visits & Latest Comments -->
	<div class="grid grid-cols-1 gap-6 xl:grid-cols-12">
		<!-- Recent Guest Visits -->
		<section class="flex flex-col justify-between rounded-2xl border border-ink-brand/25 bg-surface p-6 xl:col-span-6">
			<div>
				<div class="flex items-center justify-between border-b border-ink-brand/20 pb-3.5">
					<h2 class="font-editorial text-2xl font-medium text-ink-primary italic">
						Kunjungan Terbaru
					</h2>
					<span class="rounded-full border border-ink-brand/20 bg-canvas px-3 py-0.5 text-xs font-medium text-ink-secondary">
						Maks 50 Terakhir
					</span>
				</div>

				{#if data.visitStats.recent.length === 0}
					<div class="py-12 text-center text-sm text-ink-secondary">
						Belum ada kunjungan yang tercatat.
					</div>
				{:else}
					<div class="mt-4 max-h-96 overflow-y-auto">
						<table class="w-full text-left text-sm">
							<thead class="border-b border-ink-brand/20 text-xs font-semibold tracking-[0.1em] text-ink-secondary uppercase">
								<tr>
									<th class="py-2.5 pr-3">Tamu</th>
									<th class="py-2.5 text-right">Waktu</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-ink-brand/15">
								{#each data.visitStats.recent as visit, idx (idx)}
									<tr>
										<td class="py-3 pr-3">
											{#if visit.guest}
												<div class="flex flex-wrap items-center gap-2">
													<span class="font-semibold text-ink-primary">{visit.guest}</span>
													<span class="rounded-full border border-ink-brand/30 bg-subtle/50 px-2.5 py-0.5 text-xs font-medium text-ink-brand">
														Link Personal
													</span>
												</div>
											{:else}
												<div class="flex flex-wrap items-center gap-2">
													<span class="font-medium text-ink-primary">Tamu Umum</span>
													<span class="rounded-full border border-ink-brand/20 bg-canvas px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
														Tautan Utama
													</span>
												</div>
											{/if}
										</td>
										<td class="py-3 text-right font-mono-tabular text-xs font-medium whitespace-nowrap text-ink-secondary">
											{formatDateTime(visit.at)}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			</div>

			<div class="mt-6 border-t border-ink-brand/20 pt-4">
				<a
					href={resolve('/admin/link')}
					class="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink-brand transition-colors hover:text-ink-primary"
				>
					<span>Buat Link Undangan Baru</span>
					<Icon name="arrow-right" size={16} />
				</a>
			</div>
		</section>

		<!-- Latest 5 Guest Wishes & RSVPs -->
		<section class="flex flex-col justify-between rounded-2xl border border-ink-brand/25 bg-surface p-6 xl:col-span-6">
			<div>
				<div class="flex items-center justify-between border-b border-ink-brand/20 pb-3.5">
					<h2 class="font-editorial text-2xl font-medium text-ink-primary italic">
						Ucapan &amp; RSVP Terbaru
					</h2>
					<span class="rounded-full border border-ink-brand/20 bg-canvas px-3 py-0.5 text-xs font-medium text-ink-secondary">
						5 Terakhir
					</span>
				</div>

				{#if data.latestComments.length === 0}
					<div class="py-12 text-center text-sm text-ink-secondary">
						Belum ada konfirmasi kehadiran atau ucapan yang masuk.
					</div>
				{:else}
					<ul class="mt-4 divide-y divide-ink-brand/15">
						{#each data.latestComments as item (item.id)}
							<li class="py-3.5">
								<div class="flex flex-wrap items-center justify-between gap-2">
									<div class="flex flex-wrap items-center gap-2">
										<span class="text-base font-semibold text-ink-primary">
											{item.senderName}
										</span>
										<span
											class="rounded-full border px-2.5 py-0.5 text-xs font-semibold {item.attendance ===
											'tidak_hadir'
												? 'border-ink-brand/35 bg-subtle/60 text-ink-secondary'
												: 'border-status-success/45 bg-status-success/10 text-status-success'}"
										>
											{item.attendance === 'tidak_hadir' ? 'Tidak Hadir' : 'Hadir'}
										</span>
									</div>
									<span class="font-mono-tabular text-xs font-medium text-ink-secondary">
										{formatDateTime(item.createdAt)}
									</span>
								</div>
								{#if item.message.trim().length > 0}
									<p class="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
										{item.message}
									</p>
								{:else}
									<p class="mt-1.5 text-sm text-ink-secondary">
										Hanya konfirmasi kehadiran (tanpa pesan ucapan)
									</p>
								{/if}
							</li>
						{/each}
					</ul>
				{/if}
			</div>

			<div class="mt-6 border-t border-ink-brand/20 pt-4">
				<a
					href={resolve('/admin/comments')}
					class="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink-brand transition-colors hover:text-ink-primary"
				>
					<span>Kelola Semua Kehadiran &amp; Ucapan</span>
					<Icon name="arrow-right" size={16} />
				</a>
			</div>
		</section>
	</div>
</div>

<!-- Reset Visits Confirmation Modal -->
<ConfirmModal
	open={isResetModalOpen}
	eyebrow="Reset Statistik"
	title="Kosongkan Data Kunjungan?"
	description="Tindakan ini akan mengatur ulang seluruh pencatatan kunjungan kembali ke 0 dan tidak dapat dibatalkan."
	details={[
		'Total Kunjungan akan kembali menjadi 0',
		'Pengunjung Unik akan kembali menjadi 0',
		'Daftar Kunjungan Terbaru akan dikosongkan',
		'Data ucapan dan konfirmasi kehadiran tamu tidak terpengaruh'
	]}
	confirmLabel="Ya, Reset ke 0"
	cancelLabel="Batal"
	tone="danger"
	busy={isResetting}
	onConfirm={confirmResetVisits}
	onCancel={() => (isResetModalOpen = false)}
/>

<!-- Maintenance Mode Confirmation Modal -->
<ConfirmModal
	open={isMaintenanceModalOpen}
	eyebrow="Mode Pemeliharaan"
	title={maintenanceActive ? 'Matikan Mode Pemeliharaan?' : 'Aktifkan Mode Pemeliharaan?'}
	description={maintenanceActive
		? 'Halaman undangan publik akan segera kembali dapat dibuka oleh seluruh tamu undangan.'
		: 'Seluruh tamu publik yang belum login akan sementara diarahkan ke halaman penyesuaian hingga Anda mematikannya kembali.'}
	details={maintenanceActive
		? ['Tamu yang membuka tautan undangan akan langsung melihat undangan normal']
		: [
				'Tamu publik sementara melihat halaman "Undangan Sedang Dalam Penyesuaian"',
				'Anda sebagai admin tetap dapat membuka dan meninjau halaman undangan',
				'Banner pengingat akan terus tampil di dashboard dan halaman publik agar tidak lupa dimatikan'
			]}
	confirmLabel={maintenanceActive ? 'Ya, Buka untuk Publik' : 'Ya, Aktifkan Pemeliharaan'}
	cancelLabel="Batal"
	tone={maintenanceActive ? 'brand' : 'danger'}
	busy={isTogglingMaintenance}
	onConfirm={confirmToggleMaintenance}
	onCancel={() => (isMaintenanceModalOpen = false)}
/>
