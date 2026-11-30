<script lang="ts">
	/**
	 * /login — Single-Administrator Authentication Page
	 * Features Upstash Redis brute-force protection (5 failures -> 15m lock with live MM:SS countdown)
	 * and automatic first-login Better Auth database provisioning.
	 */
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { SITE } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import MonogramCrest from '#lib/components/icons/MonogramCrest.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let rateLimitSeconds = $state(0);
	let isSubmitting = $state(false);
	let didHydrateLock = $state(false);

	$effect(() => {
		if (!didHydrateLock) {
			rateLimitSeconds = data.rateLimitRemainingSeconds;
			didHydrateLock = true;
		}
	});

	$effect(() => {
		if (typeof form?.retryAfterSeconds === 'number' && form.retryAfterSeconds > 0) {
			rateLimitSeconds = form.retryAfterSeconds;
		}
	});

	$effect(() => {
		if (rateLimitSeconds <= 0) return;
		const timer = setInterval(() => {
			rateLimitSeconds = Math.max(0, rateLimitSeconds - 1);
		}, 1000);
		return () => clearInterval(timer);
	});

	const isLocked = $derived(rateLimitSeconds > 0);

	const formattedLockTimer = $derived.by(() => {
		const total = Math.max(0, Math.floor(rateLimitSeconds));
		const mins = String(Math.floor(total / 60)).padStart(2, '0');
		const secs = String(total % 60).padStart(2, '0');
		return `${mins}:${secs}`;
	});
</script>

<svelte:head>
	<title>Login Administrator / {SITE.title}</title>
</svelte:head>

<main class="flex min-h-dvh w-full flex-col items-center justify-center px-4 py-12">
	<div class="w-full max-w-md">
		<!-- Top Back Link -->
		<div class="mb-6 flex items-center justify-between">
			<a
				href={resolve('/')}
				class="inline-flex min-h-11 items-center gap-2 font-mono-tabular text-xs font-medium tracking-[0.18em] text-ink-secondary uppercase transition-colors hover:text-ink-primary"
			>
				<span>Kembali ke Undangan</span>
			</a>
			<span class="font-mono-tabular text-[11px] tracking-[0.2em] text-ink-sage uppercase">
				ADMIN PORTAL
			</span>
		</div>

		<!-- Architectural Login Card -->
		<div class="arch-card arch-card-offset p-6 sm:p-10">
			<div class="flex flex-col items-center border-b border-hairline pb-6 text-center">
				<MonogramCrest size="sm" showRing={false} />
				<span class="mt-4 font-mono-tabular text-[11px] font-medium tracking-[0.22em] text-ink-brand uppercase">
					RESTRICTED ACCESS
				</span>
				<h1 class="mt-1 font-display-title text-2xl font-semibold text-ink-primary sm:text-3xl">
					Portal Administrator
				</h1>
				<p class="mt-1 text-xs text-ink-secondary">
					Masuk untuk mengelola link tamu, moderasi ucapan, dan statistik kunjungan.
				</p>
			</div>

			{#if isLocked}
				<div
					role="alert"
					data-testid="login-rate-limit-banner"
					class="mt-6 flex items-start gap-3 border border-status-error bg-subtle/45 p-4 text-xs leading-relaxed text-ink-primary"
				>
					<Icon name="clock" size={18} class="mt-0.5 text-status-error" />
					<div>
						<p class="font-mono-tabular font-semibold tracking-wider text-status-error uppercase">
							Akses Login Dikunci Sementara ({formattedLockTimer})
						</p>
						<p class="mt-1">
							Terlalu banyak percobaan gagal. Silakan tunggu
							<span class="font-mono-tabular font-semibold text-status-error">{formattedLockTimer}</span>
							sebelum mencoba kembali.
						</p>
					</div>
				</div>
			{:else if form?.message}
				<div
					role="alert"
					data-testid="login-error-alert"
					class="mt-6 border border-status-error bg-subtle/40 px-4 py-3 text-xs font-medium text-status-error"
				>
					{form.message}
				</div>
			{/if}

			<form
				method="POST"
				use:enhance={() => {
					isSubmitting = true;
					return async ({ update }) => {
						await update();
						isSubmitting = false;
					};
				}}
				class="mt-6 space-y-5"
			>
				<div>
					<label
						for="admin-email"
						class="block font-mono-tabular text-xs font-medium tracking-[0.16em] text-ink-secondary uppercase"
					>
						Email Administrator
					</label>
					<input
						id="admin-email"
						name="email"
						type="email"
						required
						autocomplete="username"
						disabled={isLocked || isSubmitting}
						value={form?.email ?? ''}
						placeholder="admin@domain.com"
						class="mt-1.5 w-full border border-hairline bg-canvas/55 px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-ink-brand focus:ring-1 focus:ring-ink-brand disabled:opacity-60"
					/>
				</div>

				<div>
					<label
						for="admin-password"
						class="block font-mono-tabular text-xs font-medium tracking-[0.16em] text-ink-secondary uppercase"
					>
						Kata Sandi
					</label>
					<input
						id="admin-password"
						name="password"
						type="password"
						required
						autocomplete="current-password"
						disabled={isLocked || isSubmitting}
						placeholder="Masukkan kata sandi"
						class="mt-1.5 w-full border border-hairline bg-canvas/55 px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-ink-brand focus:ring-1 focus:ring-ink-brand disabled:opacity-60"
					/>
				</div>

				<button
					type="submit"
					disabled={isLocked || isSubmitting}
					data-testid="login-submit-btn"
					class="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-ink-brand px-6 py-3 text-xs font-medium tracking-[0.18em] text-surface uppercase transition-colors hover:bg-ink-primary disabled:bg-ink-secondary/45 disabled:text-surface/80"
				>
					{#if isLocked}
						<Icon name="clock" size={16} />
						<span class="font-mono-tabular">Terkunci ({formattedLockTimer})</span>
					{:else if isSubmitting}
						<span>Memverifikasi...</span>
					{:else}
						<Icon name="shield" size={17} />
						<span>Masuk ke Dashboard</span>
					{/if}
				</button>
			</form>
		</div>
	</div>
</main>
