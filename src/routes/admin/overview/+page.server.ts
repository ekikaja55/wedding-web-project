import { fail } from '@sveltejs/kit';
import { count, desc, eq } from 'drizzle-orm';
import { dev } from '$app/env';
import { db } from '#lib/server/db/index.ts';
import { guestComment } from '#lib/server/db/schema.ts';
import {
	getMaintenanceStatus,
	getVisitStats,
	resetVisitStats,
	setMaintenanceMode
} from '#lib/server/redis.ts';
import { type AttendanceStatus } from '#lib/constants.ts';
import { createLogger } from '#lib/utils/logger.ts';
import type { Actions, PageServerLoad } from './$types';

const log = createLogger('admin:overview');

export const load: PageServerLoad = async () => {
	const [visitStats, maintenance, commentStats] = await Promise.all([
		getVisitStats(),
		getMaintenanceStatus(true),
		(async () => {
			try {
				const [totalRows, hadirRows, tidakHadirRows, latestRows] = await Promise.all([
					db.select({ value: count() }).from(guestComment),
					db
						.select({ value: count() })
						.from(guestComment)
						.where(eq(guestComment.attendance, 'hadir')),
					db
						.select({ value: count() })
						.from(guestComment)
						.where(eq(guestComment.attendance, 'tidak_hadir')),
					db.select().from(guestComment).orderBy(desc(guestComment.createdAt)).limit(5)
				]);

				return {
					totalComments: Number(totalRows[0]?.value ?? 0),
					totalHadir: Number(hadirRows[0]?.value ?? 0),
					totalTidakHadir: Number(tidakHadirRows[0]?.value ?? 0),
					latestComments: latestRows.map((row) => {
						const attendance: AttendanceStatus =
							row.attendance === 'tidak_hadir' ? 'tidak_hadir' : 'hadir';
						return {
							id: row.id,
							senderName: row.senderName,
							attendance,
							message: row.message,
							orderIndex: row.orderIndex,
							createdAt: row.createdAt.toISOString()
						};
					})
				};
			} catch (error) {
				log.error('Failed to query comment stats for admin overview', error);
				return {
					totalComments: 0,
					totalHadir: 0,
					totalTidakHadir: 0,
					latestComments: []
				};
			}
		})()
	]);

	return {
		isDevMode: dev,
		maintenance,
		visitStats,
		totalComments: commentStats.totalComments,
		totalHadir: commentStats.totalHadir,
		totalTidakHadir: commentStats.totalTidakHadir,
		latestComments: commentStats.latestComments
	};
};

export const actions: Actions = {
	resetVisits: async ({ locals }) => {
		if (!locals.user) {
			return fail(401, { error: 'Akses ditolak.' });
		}
		const ok = await resetVisitStats();
		if (!ok) {
			return fail(500, { error: 'Gagal mereset statistik kunjungan.' });
		}
		return { resetSuccess: true };
	},

	toggleMaintenance: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { error: 'Akses ditolak.' });
		}
		const formData = await request.formData();
		const nextEnabled = formData.get('enabled') === 'true';
		const res = await setMaintenanceMode(nextEnabled);
		if (!res.ok) {
			return fail(500, {
				error: 'Gagal memperbarui status Mode Pemeliharaan. Periksa koneksi Redis.'
			});
		}
		log.info('Admin updated maintenance mode', { enabled: nextEnabled });
		return { maintenanceSuccess: true, enabled: res.status.enabled };
	}
};
