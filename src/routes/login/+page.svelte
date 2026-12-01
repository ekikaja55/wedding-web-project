<script lang="ts">
	/**
	 * /login — Single-Administrator Authentication Page
	 * Features Upstash Redis brute-force protection (5 failures -> 15m lock with live MM:SS countdown)
	 * and automatic first-login Better Auth database provisioning.
	 */
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { COUPLE, SITE } from '#lib/constants.ts';
	import Icon from '#lib/components/icons/Icon.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let rateLimitSeconds = $state(0);
	let isSubmitting = $state(false);
	let didHydrateLock = $state(false);

	const initialGroom = $derived((COUPLE.groom.nickname ?? 'A').trim().charAt(0).toUpperCase());
	const initialBride = $derived((COUPLE.bride.nickname ?? 'J').trim().charAt(0).toUpperCase());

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

<main class="relative flex min-h-dvh w-full flex-col items-center justify-center px-5 py-12">
	<div class="w-full max-w-md">
		<!-- Top Back Link -->
		<div class="mb-5 flex items-center justify-between">
			<a
				href={resolve('/')}
				class="inline-flex min-h-11 items-center gap-2 font-sans text-sm font-medium text-ink-secondary transition-colors hover:text-ink-primary"
			>
				<Icon name="home" size={16} class="text-ink-brand" />
				<span>Kembali ke Undangan</span>
			</a>
			<span class="font-display text-xs font-semibold tracking-[0.2em] text-ink-brand uppercase">
				Admin
			</span>
		</div>

		<!-- Editorial Login Card -->
		<div class="rounded-3xl border border-ink-brand/30 bg-surface p-7 shadow-xs sm:p-10">
			<div class="flex flex-col items-center border-b border-ink-brand/20 pb-6 text-center">
				<div
					aria-hidden="true"
					class="login-seal relative grid size-16 place-items-center rounded-full text-surface"
				>
					<svg viewBox="0 0 100 100" class="absolute inset-0 size-full">
						<circle
							cx="50"
							cy="50"
							r="44"
							fill="none"
							stroke="currentColor"
							stroke-opacity="0.55"
							stroke-width="1.25"
						/>
					</svg>
					<span class="relative font-editorial text-xl leading-none italic">
						{initialGroom}<span class="mx-0.5 text-[0.8em] opacity-80">&amp;</span>{initialBride}
					</span>
				</div>

				<span class="mt-5 font-display text-xs font-semibold tracking-[0.24em] text-ink-brand uppercase">
					Akses Pengelola
				</span>
				<h1 class="mt-2 font-editorial text-3xl leading-tight font-normal text-ink-primary italic sm:text-4xl">
					Masuk Dashboard
				</h1>
				<p class="mt-2 font-sans text-sm leading-relaxed text-ink-secondary">
					Kelola tautan tamu, ucapan kehadiran, dan statistik kunjungan undangan.
				</p>
			</div>

			{#if isLocked}
				<div
					role="alert"
					data-testid="login-rate-limit-banner"
					class="mt-6 flex items-start gap-3 rounded-2xl border border-status-error/50 bg-subtle/45 p-4 text-sm leading-relaxed text-ink-primary"
				>
					<Icon name="clock" size={18} class="mt-0.5 shrink-0 text-status-error" />
					<div>
						<p class="font-mono-tabular text-xs font-semibold tracking-wider text-status-error uppercase">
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
					class="mt-6 rounded-2xl border border-status-error/50 bg-subtle/40 px-4 py-3 text-sm font-medium text-status-error"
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
						class="block font-sans text-xs font-semibold tracking-[0.12em] text-ink-primary uppercase"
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
						class="mt-1.5 min-h-12 w-full rounded-full border border-ink-brand/40 bg-canvas/65 px-5 py-2.5 text-base text-ink-primary placeholder:text-ink-secondary/85 focus:border-ink-brand focus:ring-1 focus:ring-ink-brand disabled:opacity-60"
					/>
				</div>

				<div>
					<label
						for="admin-password"
						class="block font-sans text-xs font-semibold tracking-[0.12em] text-ink-primary uppercase"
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
						class="mt-1.5 min-h-12 w-full rounded-full border border-ink-brand/40 bg-canvas/65 px-5 py-2.5 text-base text-ink-primary placeholder:text-ink-secondary/85 focus:border-ink-brand focus:ring-1 focus:ring-ink-brand disabled:opacity-60"
					/>
				</div>

				<button
					type="submit"
					disabled={isLocked || isSubmitting}
					data-testid="login-submit-btn"
					class="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink-brand px-6 py-3 text-sm font-semibold tracking-wide text-surface transition-colors hover:bg-ink-primary disabled:bg-ink-secondary/55 disabled:text-surface/90"
				>
					{#if isLocked}
						<Icon name="clock" size={16} />
						<span class="font-mono-tabular">Terkunci ({formattedLockTimer})</span>
					{:else if isSubmitting}
						<span>Memverifikasi...</span>
					{:else}
						<Icon name="shield" size={18} />
						<span>Masuk ke Dashboard</span>
					{/if}
				</button>
			</form>
		</div>
	</div>
</main>

<style>
	.login-seal {
		background: radial-gradient(circle at 35% 30%, #a65540 0%, #8e412e 55%, #6e2f20 100%);
		box-shadow: 0 8px 20px -8px rgba(110, 47, 32, 0.65);
	}
</style>
