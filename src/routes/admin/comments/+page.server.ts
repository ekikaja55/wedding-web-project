import { fail } from '@sveltejs/kit';
import { and, asc, count, desc, eq, ilike, min, or, type SQL } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { guestComment } from '#lib/server/db/schema.ts';
import { type AttendanceStatus } from '#lib/constants.ts';
import { createLogger } from '#lib/utils/logger.ts';
import type { Actions, PageServerLoad } from './$types';

const log = createLogger('admin:comments');
const ADMIN_PAGE_SIZE = 15;

export type AttendanceFilter = 'all' | 'hadir' | 'tidak_hadir';

export const load: PageServerLoad = async ({ url }) => {
	const query = (url.searchParams.get('q') ?? '').trim();
	const rawAttendance = (url.searchParams.get('attendance') ?? 'all').trim();
	const attendanceFilter: AttendanceFilter =
		rawAttendance === 'hadir' || rawAttendance === 'tidak_hadir' ? rawAttendance : 'all';

	const rawPage = Number(url.searchParams.get('page') ?? '1');
	const currentPage = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
	const offset = (currentPage - 1) * ADMIN_PAGE_SIZE;

	const conditions: SQL[] = [];
	if (query.length > 0) {
		const searchCondition = or(
			ilike(guestComment.senderName, `%${query}%`),
			ilike(guestComment.message, `%${query}%`)
		);
		if (searchCondition) conditions.push(searchCondition);
	}
	if (attendanceFilter !== 'all') {
		conditions.push(eq(guestComment.attendance, attendanceFilter));
	}

	const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

	try {
		const [rows, totalRows, allCountRows, hadirCountRows, tidakHadirCountRows] = await Promise.all([
			db
				.select()
				.from(guestComment)
				.where(whereClause)
				.orderBy(asc(guestComment.orderIndex), desc(guestComment.createdAt))
				.limit(ADMIN_PAGE_SIZE)
				.offset(offset),
			db.select({ value: count() }).from(guestComment).where(whereClause),
			db.select({ value: count() }).from(guestComment),
			db
				.select({ value: count() })
				.from(guestComment)
				.where(eq(guestComment.attendance, 'hadir')),
			db
				.select({ value: count() })
				.from(guestComment)
				.where(eq(guestComment.attendance, 'tidak_hadir'))
		]);

		const totalItems = Number(totalRows[0]?.value ?? 0);
		const totalPages = Math.max(1, Math.ceil(totalItems / ADMIN_PAGE_SIZE));

		return {
			query,
			attendanceFilter,
			currentPage,
			totalPages,
			totalItems,
			pageSize: ADMIN_PAGE_SIZE,
			counts: {
				all: Number(allCountRows[0]?.value ?? 0),
				hadir: Number(hadirCountRows[0]?.value ?? 0),
				tidakHadir: Number(tidakHadirCountRows[0]?.value ?? 0)
			},
			comments: rows.map((row) => {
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
		log.error('Failed to load comments for admin moderation', error);
		return {
			query,
			attendanceFilter,
			currentPage: 1,
			totalPages: 1,
			totalItems: 0,
			pageSize: ADMIN_PAGE_SIZE,
			counts: { all: 0, hadir: 0, tidakHadir: 0 },
			comments: []
		};
	}
};

export const actions: Actions = {
	delete: async ({ request }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		if (!Number.isInteger(id) || id <= 0) {
			return fail(400, { error: 'ID komentar tidak valid.' });
		}

		try {
			await db.delete(guestComment).where(eq(guestComment.id, id));
			log.info('Admin deleted guest comment', { id });
			return { deletedId: id };
		} catch (error) {
			log.error('Admin delete comment failed', error);
			return fail(500, { error: 'Gagal menghapus komentar.' });
		}
	},

	reorder: async ({ request }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		const direction = formData.get('direction');

		if (!Number.isInteger(id) || id <= 0) {
			return fail(400, { error: 'ID komentar tidak valid.' });
		}

		try {
			const [target] = await db
				.select()
				.from(guestComment)
				.where(eq(guestComment.id, id))
				.limit(1);

			if (!target) {
				return fail(404, { error: 'Komentar tidak ditemukan.' });
			}

			let nextOrderIndex = target.orderIndex;

			if (direction === 'pin') {
				const [minRow] = await db
					.select({ minVal: min(guestComment.orderIndex) })
					.from(guestComment);
				const currentMin = Number(minRow?.minVal ?? 0);
				nextOrderIndex = Math.min(-1, currentMin - 1);
			} else if (direction === 'up') {
				nextOrderIndex = target.orderIndex - 1;
			} else if (direction === 'down') {
				nextOrderIndex = target.orderIndex + 1;
			} else if (direction === 'reset') {
				nextOrderIndex = 0;
			} else {
				const explicitOrder = Number(formData.get('orderIndex'));
				if (Number.isInteger(explicitOrder)) {
					nextOrderIndex = explicitOrder;
				}
			}

			await db
				.update(guestComment)
				.set({ orderIndex: nextOrderIndex })
				.where(eq(guestComment.id, id));

			log.info('Admin reordered guest comment', { id, nextOrderIndex });
			return { reorderedId: id, orderIndex: nextOrderIndex };
		} catch (error) {
			log.error('Admin reorder comment failed', error);
			return fail(500, { error: 'Gagal memperbarui urutan komentar.' });
		}
	}
};
