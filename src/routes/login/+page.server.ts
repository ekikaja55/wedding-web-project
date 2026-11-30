import { createHash, timingSafeEqual } from 'node:crypto';
import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from '$app/env/private';
import { auth } from '#lib/server/auth.ts';
import { db } from '#lib/server/db/index.ts';
import { user } from '#lib/server/db/schema.ts';
import {
	clearLoginFailures,
	getLoginLockStatus,
	recordLoginFailure
} from '#lib/server/redis.ts';
import { createLogger } from '#lib/utils/logger.ts';
import type { Actions, PageServerLoad } from './$types';

const log = createLogger('auth:login');

function safeCompare(a: string, b: string): boolean {
	const hashA = createHash('sha256').update(a).digest();
	const hashB = createHash('sha256').update(b).digest();
	return timingSafeEqual(hashA, hashB);
}

function resolveIp(getClientAddress: () => string): string {
	try {
		return getClientAddress();
	} catch {
		return '127.0.0.1';
	}
}

export const load: PageServerLoad = async ({ locals, getClientAddress }) => {
	if (locals.user) {
		return redirect(302, '/admin/overview');
	}

	const clientIp = resolveIp(getClientAddress);
	const lockStatus = await getLoginLockStatus(clientIp);

	return {
		rateLimitRemainingSeconds: lockStatus.retryAfterSeconds
	};
};

export const actions: Actions = {
	default: async (event) => {
		const clientIp = resolveIp(() => event.getClientAddress());

		const currentLock = await getLoginLockStatus(clientIp);
		if (currentLock.locked) {
			return fail(429, {
				message: 'Terlalu banyak percobaan login gagal. Silakan tunggu hingga hitung mundur selesai.',
				retryAfterSeconds: currentLock.retryAfterSeconds,
				email: ''
			});
		}

		const formData = await event.request.formData();
		const rawEmail = formData.get('email');
		const rawPassword = formData.get('password');

		const submittedEmail = typeof rawEmail === 'string' ? rawEmail.trim() : '';
		const submittedPassword = typeof rawPassword === 'string' ? rawPassword : '';

		const expectedEmail = (ADMIN_EMAIL ?? '').trim();
		const expectedPassword = ADMIN_PASSWORD ?? '';

		if (!expectedEmail || !expectedPassword) {
			log.error('ADMIN_EMAIL or ADMIN_PASSWORD is not configured in .env');
			return fail(500, {
				message: 'Konfigurasi ADMIN_EMAIL atau ADMIN_PASSWORD di server belum lengkap.',
				retryAfterSeconds: 0,
				email: submittedEmail
			});
		}

		const emailMatch = safeCompare(
			submittedEmail.toLowerCase(),
			expectedEmail.toLowerCase()
		);
		const passwordMatch = safeCompare(submittedPassword, expectedPassword);

		if (!emailMatch || !passwordMatch) {
			const failLock = await recordLoginFailure(clientIp);
			log.warn('Failed admin login attempt', { clientIp, locked: failLock.locked });
			return fail(failLock.locked ? 429 : 400, {
				message: failLock.locked
					? 'Batas percobaan login gagal (5x) tercapai. Akses login dikunci selama 15 menit.'
					: 'Email atau kata sandi administrator tidak sesuai.',
				retryAfterSeconds: failLock.retryAfterSeconds,
				email: submittedEmail
			});
		}

		try {
			const existingUsers = await db
				.select()
				.from(user)
				.where(eq(user.email, expectedEmail))
				.limit(1);

			if (existingUsers.length === 0) {
				log.info('Auto-bootstrapping single admin user in Better Auth database', {
					email: expectedEmail
				});
				await auth.api.signUpEmail({
					body: {
						email: expectedEmail,
						password: expectedPassword,
						name: 'Administrator'
					}
				});
			} else {
				try {
					await auth.api.signInEmail({
						body: {
							email: expectedEmail,
							password: expectedPassword
						}
					});
				} catch {
					// Sync Better Auth account if ADMIN_PASSWORD in .env was rotated
					log.info('Syncing rotated ADMIN_PASSWORD from .env into Better Auth record');
					await db.delete(user).where(eq(user.email, expectedEmail));
					await auth.api.signUpEmail({
						body: {
							email: expectedEmail,
							password: expectedPassword,
							name: 'Administrator'
						}
					});
				}
			}

			await clearLoginFailures(clientIp);
		} catch (error) {
			log.error('Unexpected error during admin authentication bootstrap', error);
			return fail(500, {
				message: 'Terjadi kesalahan saat memproses sesi login.',
				retryAfterSeconds: 0,
				email: submittedEmail
			});
		}

		return redirect(302, '/admin/overview');
	}
};
