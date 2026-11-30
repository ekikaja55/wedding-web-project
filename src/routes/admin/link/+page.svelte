<script lang="ts">
	/**
	 * /admin/link — Guest Invitation Link Generator
	 * Supports single and bulk guest name entry, generating properly encoded `/?to=...` URLs
	 * (`encodeURIComponent`) and ready-to-share WhatsApp invitation copy.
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
	<div class="border-b border-hairline pb-5">
		<span class="font-mono-tabular text-xs font-medium tracking-[0.22em] text-ink-brand uppercase">
			02 / INVITATION LINK GENERATOR
		</span>
		<h1 class="mt-1 font-display-title text-3xl font-semibold text-ink-primary">
			Generator Link Undangan Tamu
		</h1>
		<p class="mt-1 text-xs text-ink-secondary">
			Seluruh karakter khusus seperti tanda <code class="font-mono-tabular">&amp;</code> otomatis
			di-encode dengan aman agar nama tamu tampil utuh.
		</p>
	</div>

	<!-- Single Guest Generator Card -->
	<section class="arch-card p-6 sm:p-8" aria-labelledby="single-gen-heading">
		<h2 id="single-gen-heading" class="font-display-title text-xl font-semibold text-ink-primary">
			Buat Link Tamu Tunggal
		</h2>

		<form onsubmit={handleGenerateSingle} class="mt-4 flex flex-col gap-3 sm:flex-row">
			<div class="flex-1">
				<label for="single-guest-input" class="sr-only">Nama Tamu Undangan</label>
				<input
					id="single-guest-input"
					type="text"
					bind:value={singleGuestInput}
					maxlength="80"
					placeholder="Contoh: Adam & Sinta"
					data-testid="single-guest-input"
					class="min-h-11 w-full border border-hairline bg-canvas/60 px-4 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-ink-brand focus:ring-1 focus:ring-ink-brand"
				/>
			</div>
			<button
				type="submit"
				data-testid="generate-single-link-btn"
				class="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 bg-ink-brand px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-surface uppercase transition-colors hover:bg-ink-primary"
			>
				<Icon name="share-box" size={16} />
				<span>Generate Link</span>
			</button>
		</form>

		{#if singleGeneratedGuest}
			{@const generatedUrl = buildInvitationUrl(singleGeneratedGuest)}
			{@const waMessage = buildWhatsAppMessage(singleGeneratedGuest)}
			<div
				data-testid="generated-link-result"
				class="mt-6 space-y-4 border border-ink-brand/40 bg-subtle/45 p-5"
			>
				<div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
					<div class="min-w-0 flex-1">
						<p class="font-mono-tabular text-[11px] tracking-[0.18em] text-ink-secondary uppercase">
							Tamu: <strong class="text-ink-primary">{singleGeneratedGuest}</strong>
						</p>
						<p
							data-testid="generated-url-text"
							class="mt-1 truncate font-mono-tabular text-sm font-medium text-ink-brand"
						>
							{generatedUrl}
						</p>
					</div>

					<div class="flex flex-wrap items-center gap-2">
						<button
							type="button"
							data-testid="copy-generated-link-btn"
							onclick={() =>
								copyText(
									generatedUrl,
									'single-url',
									`Link undangan untuk "${singleGeneratedGuest}" berhasil disalin.`
								)}
							class="inline-flex min-h-11 items-center gap-2 bg-ink-brand px-4 py-2 text-xs font-medium tracking-[0.14em] text-surface uppercase transition-colors hover:bg-ink-primary"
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
							class="inline-flex min-h-11 items-center gap-2 border border-ink-brand bg-surface px-4 py-2 text-xs font-medium tracking-[0.14em] text-ink-brand uppercase transition-colors hover:bg-ink-brand hover:text-surface"
						>
							<Icon name={copiedKey === 'single-wa' ? 'check' : 'copy'} size={16} />
							<span>{copiedKey === 'single-wa' ? 'Pesan Tersalin' : 'Salin Pesan WA'}</span>
						</button>
					</div>
				</div>
			</div>
		{/if}
	</section>

	<!-- Bulk Guest Generator Card -->
	<section class="arch-card p-6 sm:p-8" aria-labelledby="bulk-gen-heading">
		<div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
			<div>
				<h2 id="bulk-gen-heading" class="font-display-title text-xl font-semibold text-ink-primary">
					Generator Banyak Tamu Sekaligus (Bulk)
				</h2>
				<p class="mt-0.5 text-xs text-ink-secondary">
					Masukkan satu nama tamu per baris untuk membuat daftar link sekaligus.
				</p>
			</div>
		</div>

		<form onsubmit={handleGenerateBulk} class="mt-4 space-y-3">
			<div>
				<label for="bulk-guest-textarea" class="sr-only">Daftar Nama Tamu (Satu per baris)</label>
				<textarea
					id="bulk-guest-textarea"
					rows="5"
					bind:value={bulkInput}
					placeholder={bulkPlaceholder}
					class="w-full border border-hairline bg-canvas/60 px-4 py-3 text-sm leading-relaxed text-ink-primary placeholder:text-ink-secondary/60 focus:border-ink-brand focus:ring-1 focus:ring-ink-brand"
				></textarea>
			</div>
			<div class="flex justify-end">
				<button
					type="submit"
					class="inline-flex min-h-11 items-center gap-2 border border-ink-brand bg-surface px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-brand uppercase transition-colors hover:bg-ink-brand hover:text-surface"
				>
					<Icon name="share-box" size={16} />
					<span>Generate Daftar Link</span>
				</button>
			</div>
		</form>

		{#if bulkGeneratedList.length > 0}
			<div class="mt-6 border-t border-hairline pt-5">
				<div class="mb-3 flex items-center justify-between">
					<span class="font-mono-tabular text-xs font-medium tracking-wider text-ink-primary uppercase">
						Hasil Generate ({bulkGeneratedList.length} Tamu)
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
						class="inline-flex min-h-11 items-center gap-1.5 border border-hairline bg-canvas px-3.5 py-1.5 font-mono-tabular text-xs font-medium tracking-wider text-ink-primary uppercase hover:border-ink-brand"
					>
						<Icon name={copiedKey === 'bulk-all' ? 'check' : 'copy'} size={15} />
						<span>{copiedKey === 'bulk-all' ? 'Semua Tersalin' : 'Salin Semua Link'}</span>
					</button>
				</div>

				<div class="divide-y divide-hairline border border-hairline bg-canvas/40">
					{#each bulkGeneratedList as guest, idx (idx)}
						{@const url = buildInvitationUrl(guest)}
						{@const wa = buildWhatsAppMessage(guest)}
						<div class="flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center">
							<div class="min-w-0 flex-1">
								<p class="font-display-title text-sm font-semibold text-ink-primary">{guest}</p>
								<p class="truncate font-mono-tabular text-xs text-ink-secondary">{url}</p>
							</div>
							<div class="flex shrink-0 items-center gap-2">
								<button
									type="button"
									onclick={() =>
										copyText(url, `bulk-url-${idx}`, `Link "${guest}" berhasil disalin.`)}
									class="inline-flex min-h-11 items-center gap-1.5 bg-ink-brand px-3.5 py-1.5 text-xs font-medium tracking-wider text-surface uppercase hover:bg-ink-primary"
								>
									<Icon name={copiedKey === `bulk-url-${idx}` ? 'check' : 'copy'} size={14} />
									<span>Link</span>
								</button>
								<button
									type="button"
									onclick={() =>
										copyText(wa, `bulk-wa-${idx}`, `Pesan WA "${guest}" berhasil disalin.`)}
									class="inline-flex min-h-11 items-center gap-1.5 border border-ink-brand bg-surface px-3.5 py-1.5 text-xs font-medium tracking-wider text-ink-brand uppercase hover:bg-ink-brand hover:text-surface"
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
