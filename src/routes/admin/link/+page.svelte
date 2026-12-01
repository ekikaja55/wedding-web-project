<script lang="ts">
	/**
	 * /admin/link — Guest Invitation Link Generator
	 * Supports single and bulk guest name entry, generating properly encoded personal URLs
	 * and ready-to-share WhatsApp invitation copy.
	 */
	import { page } from '$app/state';
	import { COUPLE, EVENT, SITE } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import { toast } from '#lib/stores/toast.svelte.ts';

	let singleGuestInput = $state('');
	let singleGeneratedGuest = $state('');
	let bulkInput = $state('');
	let bulkGeneratedList = $state<string[]>([]);
	let copiedKey = $state<string | null>(null);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	const baseOrigin = $derived(page.url.origin);
	const bulkPlaceholder = 'Adam & Sinta\nBudi Santoso\nKeluarga Bapak Hendra';

	function buildInvitationUrl(guestName: string): string {
		const trimmed = guestName.trim();
		if (!trimmed) return `${baseOrigin}/`;
		return `${baseOrigin}/?to=${encodeURIComponent(trimmed)}`;
	}

	function buildWhatsAppMessage(guestName: string): string {
		const link = buildInvitationUrl(guestName);
		return [
			`Kepada Yth. ${guestName.trim()},`,
			'',
			`Tanpa mengurangi rasa hormat, perkenankan kami mengundang Anda untuk menghadiri acara pernikahan kami:`,
			'',
			`${COUPLE.groom.fullName} & ${COUPLE.bride.fullName}`,
			`Hari/Tanggal: ${EVENT.displayDate}`,
			`Waktu: Pukul ${EVENT.displayTime}`,
			`Lokasi: ${EVENT.venue.address}`,
			'',
			`Informasi lengkap dan konfirmasi doa restu dapat diakses melalui tautan undangan berikut:`,
			link,
			'',
			`Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan doa restu.`,
			`Terima kasih.`
		].join('\n');
	}

	function handleGenerateSingle(event: SubmitEvent) {
		event.preventDefault();
		const cleaned = singleGuestInput.trim();
		if (!cleaned) {
			toast.error('Masukkan nama tamu terlebih dahulu.');
			return;
		}
		singleGeneratedGuest = cleaned;
		toast.success(`Link undangan untuk "${cleaned}" berhasil dibuat.`);
	}

	function handleGenerateBulk(event: SubmitEvent) {
		event.preventDefault();
		const lines = bulkInput
			.split(/\r?\n/)
			.map((l) => l.trim())
			.filter((l) => l.length > 0);

		if (lines.length === 0) {
			toast.error('Masukkan minimal satu baris nama tamu.');
			return;
		}
		bulkGeneratedList = lines;
		toast.success(`Berhasil membuat ${lines.length} link undangan.`);
	}

	async function copyText(text: string, key: string, successNotice: string) {
		try {
			await navigator.clipboard.writeText(text);
			copiedKey = key;
			toast.success(successNotice);
			if (copyTimer) clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				copiedKey = null;
			}, 2400);
		} catch {
			toast.error('Gagal menyalin ke clipboard.');
		}
	}
</script>

<svelte:head>
	<title>Generator Link Tamu / Admin {SITE.title}</title>
</svelte:head>

<div class="space-y-8">
	<!-- Page Header -->
	<div class="border-b border-ink-brand/20 pb-5">
		<span class="font-display text-xs font-semibold tracking-[0.22em] text-ink-brand uppercase">
			Tautan Personal Tamu
		</span>
		<h1 class="mt-1.5 font-editorial text-4xl leading-tight font-normal text-ink-primary italic sm:text-[2.65rem]">
			Generator Link Undangan
		</h1>
		<p class="mt-1.5 font-sans text-sm leading-relaxed text-ink-secondary">
			Nama tamu beserta simbol seperti tanda <strong class="font-semibold text-ink-primary">&amp;</strong> otomatis
			disesuaikan agar tampil utuh saat tautan dibuka.
		</p>
	</div>

	<!-- Two-column layout on wide screens, stacked on mobile -->
	<div class="grid grid-cols-1 gap-6 xl:grid-cols-12">
		<!-- Single Guest Generator Card -->
		<section
			class="rounded-2xl border border-ink-brand/25 bg-surface p-6 sm:p-7 xl:col-span-5"
			aria-labelledby="single-gen-heading"
		>
			<h2 id="single-gen-heading" class="font-editorial text-2xl font-medium text-ink-primary italic">
				Buat Link Satu Tamu
			</h2>
			<p class="mt-1 text-sm text-ink-secondary">
				Cocok untuk membuat satu tautan personal beserta pesan WhatsApp siap kirim.
			</p>

			<form onsubmit={handleGenerateSingle} class="mt-5 space-y-3">
				<div>
					<label
						for="single-guest-input"
						class="block text-xs font-semibold tracking-[0.12em] text-ink-primary uppercase"
					>
						Nama Tamu Undangan
					</label>
					<input
						id="single-guest-input"
						type="text"
						bind:value={singleGuestInput}
						maxlength="80"
						placeholder="Contoh: Adam & Sinta"
						data-testid="single-guest-input"
						class="mt-1.5 min-h-12 w-full rounded-full border border-ink-brand/35 bg-canvas/65 px-5 py-2.5 text-base text-ink-primary placeholder:text-ink-secondary/85 focus:border-ink-brand focus:ring-1 focus:ring-ink-brand"
					/>
				</div>
				<button
					type="submit"
					data-testid="generate-single-link-btn"
					class="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink-brand px-6 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-ink-primary sm:w-auto"
				>
					<Icon name="share-box" size={16} />
					<span>Buat Link</span>
				</button>
			</form>

			{#if singleGeneratedGuest}
				{@const generatedUrl = buildInvitationUrl(singleGeneratedGuest)}
				{@const waMessage = buildWhatsAppMessage(singleGeneratedGuest)}
				<div
					data-testid="generated-link-result"
					class="mt-6 space-y-4 rounded-2xl border border-ink-brand/35 bg-subtle/45 p-5"
				>
					<div class="min-w-0">
						<p class="text-xs font-semibold tracking-[0.12em] text-ink-secondary uppercase">
							Tamu: <strong class="text-ink-primary">{singleGeneratedGuest}</strong>
						</p>
						<p
							data-testid="generated-url-text"
							class="mt-1.5 break-all font-mono-tabular text-sm font-medium text-ink-brand"
						>
							{generatedUrl}
						</p>
					</div>

					<div class="flex flex-wrap items-center gap-2.5">
						<button
							type="button"
							data-testid="copy-generated-link-btn"
							onclick={() =>
								copyText(
									generatedUrl,
									'single-url',
									`Link undangan untuk "${singleGeneratedGuest}" berhasil disalin.`
								)}
							class="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink-brand px-5 py-2 text-sm font-semibold text-surface transition-colors hover:bg-ink-primary"
						>
							<Icon name={copiedKey === 'single-url' ? 'check' : 'copy'} size={16} />
							<span>{copiedKey === 'single-url' ? 'Tersalin' : 'Salin Link'}</span>
						</button>

						<button
							type="button"
							onclick={() =>
								copyText(
									waMessage,
									'single-wa',
									`Template pesan WhatsApp untuk "${singleGeneratedGuest}" berhasil disalin.`
								)}
							class="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink-brand bg-surface px-5 py-2 text-sm font-semibold text-ink-brand transition-colors hover:bg-ink-brand hover:text-surface"
						>
							<Icon name={copiedKey === 'single-wa' ? 'check' : 'copy'} size={16} />
							<span>{copiedKey === 'single-wa' ? 'Pesan Tersalin' : 'Salin Pesan WA'}</span>
						</button>
					</div>
				</div>
			{/if}
		</section>

		<!-- Bulk Guest Generator Card -->
		<section
			class="rounded-2xl border border-ink-brand/25 bg-surface p-6 sm:p-7 xl:col-span-7"
			aria-labelledby="bulk-gen-heading"
		>
			<h2 id="bulk-gen-heading" class="font-editorial text-2xl font-medium text-ink-primary italic">
				Buat Banyak Link Sekaligus
			</h2>
			<p class="mt-1 text-sm text-ink-secondary">
				Tulis satu nama tamu per baris untuk menghasilkan daftar tautan sekaligus.
			</p>

			<form onsubmit={handleGenerateBulk} class="mt-5 space-y-3.5">
				<div>
					<label
						for="bulk-guest-textarea"
						class="block text-xs font-semibold tracking-[0.12em] text-ink-primary uppercase"
					>
						Daftar Nama Tamu (Satu per baris)
					</label>
					<textarea
						id="bulk-guest-textarea"
						rows="5"
						bind:value={bulkInput}
						placeholder={bulkPlaceholder}
						class="mt-1.5 w-full rounded-2xl border border-ink-brand/35 bg-canvas/65 px-5 py-3.5 text-base leading-relaxed text-ink-primary placeholder:text-ink-secondary/85 focus:border-ink-brand focus:ring-1 focus:ring-ink-brand"
					></textarea>
				</div>
				<div class="flex justify-end">
					<button
						type="submit"
						class="inline-flex min-h-12 items-center gap-2 rounded-full border border-ink-brand bg-surface px-6 py-2.5 text-sm font-semibold text-ink-brand transition-colors hover:bg-ink-brand hover:text-surface"
					>
						<Icon name="share-box" size={16} />
						<span>Buat Daftar Link</span>
					</button>
				</div>
			</form>

			{#if bulkGeneratedList.length > 0}
				<div class="mt-6 border-t border-ink-brand/20 pt-5">
					<div class="mb-3.5 flex flex-wrap items-center justify-between gap-2">
						<span class="text-sm font-semibold text-ink-primary">
							Hasil ({bulkGeneratedList.length} Tamu)
						</span>
						<button
							type="button"
							onclick={() =>
								copyText(
									bulkGeneratedList
										.map((name) => `${name}: ${buildInvitationUrl(name)}`)
										.join('\n'),
									'bulk-all',
									'Seluruh daftar link berhasil disalin.'
								)}
							class="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ink-brand/40 bg-canvas px-4 py-1.5 text-xs font-semibold text-ink-primary transition-colors hover:border-ink-brand hover:text-ink-brand"
						>
							<Icon name={copiedKey === 'bulk-all' ? 'check' : 'copy'} size={15} />
							<span>{copiedKey === 'bulk-all' ? 'Semua Tersalin' : 'Salin Semua Link'}</span>
						</button>
					</div>

					<div class="divide-y divide-ink-brand/15 rounded-2xl border border-ink-brand/20 bg-canvas/50">
						{#each bulkGeneratedList as guest, idx (idx)}
							{@const url = buildInvitationUrl(guest)}
							{@const wa = buildWhatsAppMessage(guest)}
							<div class="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
								<div class="min-w-0 flex-1">
									<p class="text-base font-semibold text-ink-primary">{guest}</p>
									<p class="mt-0.5 truncate font-mono-tabular text-xs text-ink-secondary">{url}</p>
								</div>
								<div class="flex shrink-0 items-center gap-2">
									<button
										type="button"
										onclick={() =>
											copyText(url, `bulk-url-${idx}`, `Link "${guest}" berhasil disalin.`)}
										class="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ink-brand px-4 py-1.5 text-xs font-semibold text-surface transition-colors hover:bg-ink-primary"
									>
										<Icon name={copiedKey === `bulk-url-${idx}` ? 'check' : 'copy'} size={14} />
										<span>Link</span>
									</button>
									<button
										type="button"
										onclick={() =>
											copyText(wa, `bulk-wa-${idx}`, `Pesan WA "${guest}" berhasil disalin.`)}
										class="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ink-brand bg-surface px-4 py-1.5 text-xs font-semibold text-ink-brand transition-colors hover:bg-ink-brand hover:text-surface"
									>
										<Icon name={copiedKey === `bulk-wa-${idx}` ? 'check' : 'copy'} size={14} />
										<span>Pesan WA</span>
									</button>
								</div>
							</div>
						{/each}
					</div>
				</div>
			{/if}
		</section>
	</div>
</div>
